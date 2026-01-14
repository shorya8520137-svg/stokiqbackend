const fs = require('fs');

console.log('🔧 Fixing PermissionsController.js database queries...');

// Read the file
let content = fs.readFileSync('PermissionsController.js', 'utf8');

// Create backup
fs.writeFileSync('PermissionsController.js.backup', content);
console.log('📁 Backup created: PermissionsController.js.backup');

// Fix all the destructuring issues
content = content.replace(
    /const \[users\] = await db\.execute\(/g,
    'const result = await db.execute('
);

content = content.replace(
    /const \[permissions\] = await db\.execute\(/g,
    'const permResult = await db.execute('
);

content = content.replace(
    /const \[existingUsers\] = await db\.execute\(/g,
    'const existingResult = await db.execute('
);

content = content.replace(
    /const \[result\] = await db\.execute\(/g,
    'const insertResult = await db.execute('
);

content = content.replace(
    /const \[roles\] = await db\.execute\(/g,
    'const rolesResult = await db.execute('
);

content = content.replace(
    /const \[logs\] = await db\.execute\(/g,
    'const logsResult = await db.execute('
);

content = content.replace(
    /const \[countResult\] = await db\.execute\(/g,
    'const countQuery = await db.execute('
);

content = content.replace(
    /const \[userStats\] = await db\.execute\(/g,
    'const userStatsResult = await db.execute('
);

content = content.replace(
    /const \[roleStats\] = await db\.execute\(/g,
    'const roleStatsResult = await db.execute('
);

content = content.replace(
    /const \[permissionStats\] = await db\.execute\(/g,
    'const permStatsResult = await db.execute('
);

content = content.replace(
    /const \[recentActivity\] = await db\.execute\(/g,
    'const activityResult = await db.execute('
);

// Now add the array handling after each query
const lines = content.split('\n');
const newLines = [];

for (let i = 0; i < lines.length; i++) {
    newLines.push(lines[i]);
    
    // Add array handling after specific queries
    if (lines[i].includes('const result = await db.execute(')) {
        // Skip to end of query
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]); // Add the closing line
        }
        newLines.push('            const users = Array.isArray(result) ? result[0] : result;');
        i = j;
    } else if (lines[i].includes('const permResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const permissions = Array.isArray(permResult) ? permResult[0] : permResult;');
        i = j;
    } else if (lines[i].includes('const existingResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const existingUsers = Array.isArray(existingResult) ? existingResult[0] : existingResult;');
        i = j;
    } else if (lines[i].includes('const insertResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const result = Array.isArray(insertResult) ? insertResult[0] : insertResult;');
        i = j;
    } else if (lines[i].includes('const rolesResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const roles = Array.isArray(rolesResult) ? rolesResult[0] : rolesResult;');
        i = j;
    } else if (lines[i].includes('const logsResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const logs = Array.isArray(logsResult) ? logsResult[0] : logsResult;');
        i = j;
    } else if (lines[i].includes('const countQuery = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const countResult = Array.isArray(countQuery) ? countQuery[0] : countQuery;');
        i = j;
    } else if (lines[i].includes('const userStatsResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const userStats = Array.isArray(userStatsResult) ? userStatsResult[0] : userStatsResult;');
        i = j;
    } else if (lines[i].includes('const roleStatsResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const roleStats = Array.isArray(roleStatsResult) ? roleStatsResult[0] : roleStatsResult;');
        i = j;
    } else if (lines[i].includes('const permStatsResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const permissionStats = Array.isArray(permStatsResult) ? permStatsResult[0] : permStatsResult;');
        i = j;
    } else if (lines[i].includes('const activityResult = await db.execute(')) {
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(']);') && !lines[j].includes(');')) {
            newLines.push(lines[j]);
            j++;
        }
        if (j < lines.length) {
            newLines.push(lines[j]);
        }
        newLines.push('            const recentActivity = Array.isArray(activityResult) ? activityResult[0] : activityResult;');
        i = j;
    }
}

// Write the fixed content
fs.writeFileSync('PermissionsController.js', newLines.join('\n'));

console.log('✅ Fixed all database queries!');
console.log('🔍 Checking fixes...');

// Verify the fixes
const fixedContent = fs.readFileSync('PermissionsController.js', 'utf8');
const arrayChecks = (fixedContent.match(/Array\.isArray/g) || []).length;
console.log(`📊 Added ${arrayChecks} array checks`);

console.log('🎉 PermissionsController.js has been fixed!');
