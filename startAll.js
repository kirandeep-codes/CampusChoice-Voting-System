const { exec } = require('child_process');

// Display a welcome message
console.log("Welcome to my website!");

// List of scripts you want to run concurrently
const scripts = [
	'node add-user.js',
	'node addnewusers.js',
	'node admin-login.js',
	'node candidate.js',
	'node electmanage.js',
	'node login.js',
	'node register.js',
	'node profile.js',
	'node result.js',
	'node supelection.js',
	'node user-dashboard.js',
	'node usermanage.js',
	'node contact.js',  
	'node report.js',
	'node admin_report.js',
	'node vote.js'
];

// Function to run a script
function runScript(script) {
	const process = exec(script);

	process.stdout.on('data', (data) => {
		console.log(`${script}: ${data}`);
	});

	process.stderr.on('data', (data) => {
		console.error(`${script} error: ${data}`);
	});

	process.on('close', (code) => {
		console.log(`${script} exited with code ${code}`);
	});
}

// Run all the scripts concurrently
scripts.forEach(runScript);
