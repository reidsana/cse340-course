
import { body, validationResult } from 'express-validator';

import {
    getUpcomingProjects,
    getProjectDetails,
    createProject,
    updateProject,
    addVolunteer,
    removeVolunteer,
    getVolunteerProjects
} from '../models/projects.js';

import {
    getCategoriesByProjectId
} from '../models/categories.js';

import {
    getAllOrganizations
} from '../models/organizations.js';

// Define validation rules for project forms
const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Project title is required')
        .isLength({ min: 3, max: 200 })
        .withMessage('Project title must be between 3 and 200 characters'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Project description is required')
        .isLength({ max: 1000 })
        .withMessage('Project description cannot exceed 1000 characters'),

    body('location')
        .trim()
        .notEmpty()
        .withMessage('Project location is required')
        .isLength({ max: 200 })
        .withMessage('Project location cannot exceed 200 characters'),

    body('date')
        .notEmpty()
        .withMessage('Project date is required')
        .isISO8601()
        .withMessage('Please provide a valid project date'),

    body('organizationId')
        .notEmpty()
        .withMessage('Please select an organization')
        .isInt()
        .withMessage('Please select a valid organization')
];

// Number of upcoming projects to display
const NUMBER_OF_UPCOMING_PROJECTS = 5;

// Display the next five upcoming projects
const showProjectsPage = async (req, res, next) => {
    try {
        const projects = await getUpcomingProjects(
            NUMBER_OF_UPCOMING_PROJECTS
        );

        console.log('Upcoming Projects:', projects);

        res.render('projects', {
            title: 'Upcoming Service Projects',
            projects
        });
    } catch (error) {
        next(error);
    }
};

// Display one project's details
const showProjectDetailsPage = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectDetails(projectId);

        if (!project) {
            const error = new Error('Project Not Found');
            error.status = 404;
            return next(error);
        }

        const categories = await getCategoriesByProjectId(projectId);

        let isVolunteer = false;

        if (req.session.user) {
            const volunteerProjects = await getVolunteerProjects(
                req.session.user.user_id
            );

            isVolunteer = volunteerProjects.some(
                volunteerProject =>
                    volunteerProject.project_id === Number(projectId)
            );
        }

        res.render('project', {
            title: 'Project Details',
            project,
            categories,
            isVolunteer
        });
    } catch (error) {
        next(error);
    }
};

// Display the new project form
const showNewProjectForm = async (req, res) => {
    const organizations = await getAllOrganizations();

    const title = 'Add New Service Project';

    res.render('new-project', {
        title,
        organizations
    });
};

// Process the new project form submission
const processNewProjectForm = async (req, res) => {
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const {
        title,
        description,
        location,
        date,
        organizationId
    } = req.body;

    try {
        const newProjectId = await createProject(
            title,
            description,
            location,
            date,
            organizationId
        );

        req.flash(
            'success',
            'New service project created successfully!'
        );

        res.redirect(`/project/${newProjectId}`);
    } catch (error) {
        console.error('Error creating new project:', error);

        req.flash(
            'error',
            'There was an error creating the service project.'
        );

        res.redirect('/new-project');
    }
};

// Display the edit project form
const showEditProjectForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        const projectDetails = await getProjectDetails(projectId);

        if (!projectDetails) {
            const error = new Error('Project Not Found');
            error.status = 404;
            return next(error);
        }

        const organizations = await getAllOrganizations();

        const title = 'Edit Service Project';

        res.render('edit-project', {
            title,
            projectDetails,
            organizations
        });
    } catch (error) {
        next(error);
    }
};

// Process the edit project form submission
const processEditProjectForm = async (req, res, next) => {
    const results = validationResult(req);

    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect(`/edit-project/${req.params.id}`);
    }

    const projectId = req.params.id;

    const {
        title,
        description,
        location,
        date,
        organizationId
    } = req.body;

    try {
        await updateProject(
            projectId,
            title,
            description,
            location,
            date,
            organizationId
        );

        req.flash(
            'success',
            'Service project updated successfully!'
        );

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

// Add a logged-in user as a project volunteer
const processVolunteerSignup = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await addVolunteer(userId, projectId);

        req.flash(
            'success',
            'You have successfully signed up to volunteer for this project!'
        );

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

// Remove a logged-in user from a project's volunteer list
const processVolunteerRemoval = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await removeVolunteer(userId, projectId);

        req.flash(
            'success',
            'You have successfully removed yourself from this project.'
        );

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

// Export controller functions and validation rules
export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    projectValidation,
    showEditProjectForm,
    processEditProjectForm,
    processVolunteerSignup,
    processVolunteerRemoval
};

