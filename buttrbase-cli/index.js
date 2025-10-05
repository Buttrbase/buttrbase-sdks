#!/usr/bin/env node

const { Command } = require('commander');
const { ButtrBaseClient } = require('js-sdk');
const fs = require('fs');
const os = require('os');
const path = require('path');

const program = new Command();
const configPath = path.join(os.homedir(), '.buttrbase-cli.json');

program
  .name('buttrbase')
  .description('CLI for interacting with the Buttrbase platform')
  .option('--api-url <url>', 'The base URL for the Buttrbase API', 'http://localhost:8000');

// Initialize the ButtrBase client
const options = program.opts();
const client = new ButtrBaseClient(options.apiUrl);

// Function to save the session token
const saveToken = (token) => {
  fs.writeFileSync(configPath, JSON.stringify({ token }));
};

// Function to load the session token
const loadToken = () => {
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    return config.token;
  }
  return null;
};

// Function to clear the session token
const clearToken = () => {
  if (fs.existsSync(configPath)) {
    fs.unlinkSync(configPath);
  }
};

program
  .name('buttrbase')
  .description('CLI for interacting with the Buttrbase platform')
  .version('0.0.1');

// Hook to load token before authenticated commands
program.hook('preAction', (thisCommand, actionCommand) => {
  const token = loadToken();
  if (token) {
    client.setToken(token);
  }

  // List of commands that do not require authentication
  const openCommands = ['login', 'register', 'status'];
  if (!openCommands.includes(actionCommand.name()) && !token) {
    console.error('Error: You must be logged in to use this command.');
    process.exit(1);
  }
});

// Auth Command
const auth = program.command('auth')
  .description('Handle authentication');

auth
  .command('login <email> <password>')
  .option('-o, --org <org_name>', 'Organization name')
  .description('Login to Buttrbase')
  .action(async (email, password, options) => {
    try {
      const { access_token } = await client.auth.login(email, password, options.org);
      saveToken(access_token);
      console.log('Login successful!');
    } catch (error) {
      console.error(`Login failed: ${error.message}`);
    }
  });

auth
  .command('register <email> <password>')
  .option('-o, --org <org_name>', 'Organization name')
  .option('-u, --username <username>', 'Username')
  .option('-f, --first_name <first_name>', 'First name')
  .option('-l, --last_name <last_name>', 'Last name')
  .description('Register a new user and organization')
  .action(async (email, password, options) => {
    try {
      await client.auth.register(email, password, options.org, options.username, options.first_name, options.last_name);
      console.log('Registration successful! Please login.');
    } catch (error) {
      console.error(`Registration failed: ${error.message}`, error);
    }
  });

auth
  .command('logout')
  .description('Logout from Buttrbase')
  .action(() => {
    clearToken();
    console.log('Logged out successfully.');
  });

auth
  .command('status')
  .description('Check authentication status')
  .action(() => {
    const token = loadToken();
    if (token) {
      console.log('You are logged in.');
      // You could add a call to a "verify token" endpoint here
    } else {
      console.log('You are not logged in.');
    }
  });


// Orgs Command
const orgs = program.command('orgs')
  .description('Manage organizations');

orgs
  .command('create <org_name>')
  .description('Create a new organization')
  .option('-d, --display-name <displayName>', 'Display name for the organization')
  .action(async (org_name, options) => {
    try {
      const displayName = options.displayName || org_name;
      const newOrg = await client.organizations.create(org_name, displayName);
      console.log('Organization created successfully:');
      console.log(newOrg);
    } catch (error) {
      console.error(`Error: ${error.message}`);
    }
  });

orgs
  .command('list')
  .description('List organizations for the user')
  .action(async () => {
    try {
      const orgs = await client.organizations.list();
      console.log('Organizations:');
      console.table(orgs);
    } catch (error) {
      console.error(`Error: ${error.message}`);
    }
  });

// RBAC Command
const rbac = program.command('rbac')
    .description('Manage Roles, Permissions, and Feature Flags');

rbac
    .command('get-product-permissions <productId>')
    .description("Get the 'palette' of permissions available for a product.")
    .action(async (productId) => {
        try {
            const permissions = await client.rbac.getProductPermissions(productId);
            console.log('Available Permissions:');
            console.table(permissions);
        } catch (error) {
            console.error(`Error: ${error.message}`);
        }
    });

rbac
    .command('create-product-role <productId> <roleName>')
    .description('Create a new role for a product.')
    .option('-p, --permissions <ids>', 'Comma-separated list of permission IDs to assign.')
    .action(async (productId, roleName, options) => {
        try {
            const permissionIds = options.permissions ? options.permissions.split(',').map(id => parseInt(id.trim())) : [];
            const roleData = {
                name: roleName,
                permissions: permissionIds.map(id => ({ id })),
            };
            const newRole = await client.rbac.createProductRole(productId, roleData);
            console.log('Role created successfully:');
            console.log(newRole);
        } catch (error) {
            console.error(`Error: ${error.message}`);
        }
    });

rbac
    .command('get-assignable-roles <orgUuid> <productId>')
    .description("Get the list of roles an Org Admin can assign to their users.")
    .action(async (orgUuid, productId) => {
        try {
            const roles = await client.rbac.getAssignableRoles(orgUuid, productId);
            console.log('Assignable Roles:');
            console.table(roles);
        } catch (error) {
            console.error(`Error: ${error.message}`);
        }
    });

rbac
    .command('assign-role <orgUuid> <userUuid> <roleId>')
    .description('Assign a role to a user within an organization.')
    .action(async (orgUuid, userUuid, roleId) => {
        try {
            await client.rbac.assignRoleToUser(orgUuid, userUuid, parseInt(roleId));
            console.log('Role assigned successfully!');
        } catch (error) {
            console.error(`Error: ${error.message}`);
        }
    });


program.parse(process.argv);