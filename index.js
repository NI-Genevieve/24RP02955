const express = require('express');
const session = require('express-session');
const { Op } = require('sequelize');
const db = require('./config/connection');

// Import models with all Foreign Key associations
const { Student, Option, Department, Project, Supervisor } = require('./model/association');

const app = express();

// 1. View Engine & Body Parsers (MUST come before routes)
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// 2. Session Setup
app.use(session({
    secret: '24RP02955',
    resave: false,
    saveUninitialized: false
}));

// 3. Make logged-in user available to all EJS views (nav, header, dashboards)
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// ================= AUTHENTICATION ROUTES =================

// Login Page
app.get('/', (req, res) => {
    if (req.session.user) return res.redirect('/dashboard');
    res.render('login', { error: null });
});

// Register Page (loads Options from DB for dropdown)
app.get('/register', async (req, res) => {
    try {
        const options = await Option.findAll();
        res.render('register', { options, error: null });
    } catch (error) {
        res.status(500).send('Database Error: ' + error.message);
    }
});

// Handle Registration (Student, HOD, or Lecturer)
app.post('/register', async (req, res) => {
    const { Role, UserId, FirstName, LastName, Gender, Email, PhoneNumber, OptionCode, Password } = req.body || {};

    try {
        if (Role === 'Lecturer') {
            // Saved in Supervisor table with ProjectCode = null (respects FK)
            await Supervisor.create({
                SupervisorEmail: Email.trim(),
                SpervisorFirstName: FirstName.trim(),
                SpervisorLastName: LastName.trim(),
                SpervisorPhoneNumber: PhoneNumber.trim(),
                Password,
                ProjectCode: null
            });
        } else {
            // Saved in Student table (Role = 'Student' or 'HOD')
            const regNo = UserId.trim().toUpperCase();
            await Student.create({
                StudentRegNumber: regNo,
                StudentFirstName: FirstName.trim(),
                StudentLastName: LastName.trim(),
                StudentGender: Gender,
                StudentEmail: Email.trim(),
                StudentPhoneNumber: PhoneNumber.trim(),
                OptionCode,
                Role: Role || 'Student',
                Password
            });

            // Link student to Option FK if Student role
            if ((Role || 'Student') === 'Student') {
                await Option.update(
                    { StudnetRegNumber: regNo },
                    { where: { OptionCode } }
                );
            }
        }
        res.redirect('/');
    } catch (error) {
        const options = await Option.findAll();
        const detail = error.errors
            ? error.errors.map(e => e.message).join(', ')
            : (error.parent ? error.parent.sqlMessage : error.message);
        res.render('register', { options, error: 'Registration failed: ' + detail });
    }
});

// Handle Login (Student/HOD via StudentRegNumber OR Lecturer via SupervisorEmail)
app.post('/login', async (req, res) => {
    const { LoginId, Password } = req.body || {};

    try {
        // 1. Check Student or HOD
        const studentOrHod = await Student.findOne({
            where: { StudentRegNumber: LoginId.trim().toUpperCase(), Password }
        });
        if (studentOrHod) {
            req.session.user = {
                id: studentOrHod.StudentRegNumber,
                name: `${studentOrHod.StudentFirstName} ${studentOrHod.StudentLastName}`,
                optionCode: studentOrHod.OptionCode,
                role: studentOrHod.Role || 'Student'
            };
            return res.redirect('/dashboard');
        }

        // 2. Check Lecturer (Supervisor)
        const lecturer = await Supervisor.findOne({
            where: { SupervisorEmail: LoginId.trim(), Password }
        });
        if (lecturer) {
            req.session.user = {
                id: lecturer.SupervisorEmail,
                name: `${lecturer.SpervisorFirstName} ${lecturer.SpervisorLastName}`,
                optionCode: 'ALL',
                role: 'Lecturer'
            };
            return res.redirect('/dashboard');
        }

        res.render('login', { error: 'Invalid Registration Number / Email or Password.' });
    } catch (error) {
        res.status(500).send('Login Error: ' + error.message);
    }
});

// Logout
app.get('/logout', (req, res) => {
    req.session.destroy(() => res.redirect('/'));
});

// ================= ROLE-BASED DASHBOARDS =================

app.get('/dashboard', async (req, res) => {
    if (!req.session.user) return res.redirect('/');
    const currentUser = req.session.user;

    try {
        // 1. STUDENT DASHBOARD
        if (currentUser.role === 'Student') {
            const search = req.query.search || '';
            const finishedProjects = await Project.findAll({
                where: {
                    Status: 'Completed',
                    ProjectName: { [Op.like]: `%${search}%` }
                }
            });
            const myProjects = await Project.findAll({
                where: { StudentRegNumber: currentUser.id }
            });
            const supervisors = await Supervisor.findAll();
            const editProject = req.query.edit ? await Project.findByPk(req.query.edit) : null;

            return res.render('student_dashboard', {
                finishedProjects,
                myProjects,
                supervisors,
                editProject,
                search,
                showForm: req.query.new === '1' || Boolean(editProject)
            });
        }

        // 2. HOD DASHBOARD (Assigns Lecturer to Student Proposal)
        if (currentUser.role === 'HOD') {
            const proposals = await Project.findAll({
                where: { OptionCode: currentUser.optionCode }
            });
            const lecturers = await Supervisor.findAll();
            return res.render('hod_dashboard', { proposals, lecturers });
        }

        // 3. LECTURER DASHBOARD (Checks Society Impact & Approves/Rejects)
        if (currentUser.role === 'Lecturer') {
            const supRecord = await Supervisor.findByPk(currentUser.id);
            const assignedProjects = (supRecord && supRecord.ProjectCode)
                ? await Project.findAll({ where: { ProjectCode: supRecord.ProjectCode } })
                : [];
            return res.render('lecturer_dashboard', { assignedProjects });
        }
    } catch (error) {
        res.status(500).send('Dashboard Error: ' + error.message);
    }
});

// ================= STUDENT ACTIONS =================

// Submit New Proposal (links OptionCode & StudentRegNumber FKs)
app.post('/projects', async (req, res) => {
    try {
        await Project.create({
            ProjectCode: req.body.ProjectCode.trim().toUpperCase(),
            ProjectName: req.body.ProjectName.trim(),
            ProjectProblems: req.body.ProjectProblems.trim(),
            ProjectSolutions: req.body.ProjectSolutions.trim(),
            ProjectAbstract: req.body.ProjectAbstract.trim(),
            StudentRegNumber: req.session.user.id,
            OptionCode: req.session.user.optionCode,
            Status: 'Pending'
        });
        res.redirect('/dashboard');
    } catch (error) {
        const detail = error.parent ? error.parent.sqlMessage : error.message;
        res.status(400).send('Error submitting proposal: ' + detail);
    }
});

// Update Proposal (Allowed only before approval)
app.post('/projects/update/:code', async (req, res) => {
    try {
        await Project.update(
            {
                ProjectName: req.body.ProjectName.trim(),
                ProjectProblems: req.body.ProjectProblems.trim(),
                ProjectSolutions: req.body.ProjectSolutions.trim(),
                ProjectAbstract: req.body.ProjectAbstract.trim()
            },
            { where: { ProjectCode: req.params.code, Status: 'Pending' } }
        );
        res.redirect('/dashboard');
    } catch (error) {
        res.status(400).send('Error updating proposal: ' + error.message);
    }
});

// Delete Proposal (Allowed only before approval)
app.post('/projects/delete/:code', async (req, res) => {
    try {
        await Project.destroy({
            where: { ProjectCode: req.params.code, Status: 'Pending' }
        });
        res.redirect('/dashboard');
    } catch (error) {
        res.status(500).send('Error deleting proposal: ' + error.message);
    }
});

// Submit Final Dissertation & Source Code upon Completion
app.post('/projects/complete/:code', async (req, res) => {
    try {
        const { ProjectDissertation, ProjectSourceCodes, StudentMessage } = req.body;
        await Project.update(
            { ProjectDissertation, ProjectSourceCodes, StudentMessage, Status: 'Completed' },
            { where: { ProjectCode: req.params.code } }
        );
        res.redirect('/dashboard');
    } catch (error) {
        res.status(400).send('Error submitting completed work: ' + error.message);
    }
});

// ================= HOD ACTION: ASSIGN SUPERVISOR =================

app.post('/hod/assign/:code', async (req, res) => {
    try {
        await Supervisor.update(
            { ProjectCode: req.params.code },
            { where: { SupervisorEmail: req.body.SupervisorEmail } }
        );
        await Project.update(
            { Status: 'Assigned' },
            { where: { ProjectCode: req.params.code } }
        );
        res.redirect('/dashboard');
    } catch (error) {
        res.status(400).send('Error assigning lecturer: ' + error.message);
    }
});

// ================= LECTURER ACTION: SOCIETY IMPACT & APPROVAL =================

app.post('/lecturer/review/:code', async (req, res) => {
    try {
        const { Status, SocietyImpactNote } = req.body;
        await Project.update(
            { Status, SocietyImpactNote },
            { where: { ProjectCode: req.params.code } }
        );
        res.redirect('/dashboard');
    } catch (error) {
        res.status(400).send('Error reviewing project: ' + error.message);
    }
});

// ================= CONNECT DATABASE & START SERVER =================

db.sync()
    .then(async () => {
        const count = await Option.count();
        if (count === 0) {
            await Option.bulkCreate([
                { OptionCode: 'IT', OptionName: 'Information Technology' },
                { OptionCode: 'ET', OptionName: 'Electronics and Telecommunication' },
                { OptionCode: 'Civil', OptionName: 'Civil Engineering' }
            ]);
        }
        console.log('Connected to fyp1 database & all 5 tables created!');
        app.listen(5400, () => {
            console.log('Server running on http://localhost:5400');
        });
    })
    .catch((err) => console.error('Database error:', err.message));