/**
 * Parse a single log line into a structured object.
 * 
 * @param {string} logLine - A string in format "YYYY-MM-DD HH:MM:SS LEVEL Message"
 * @returns {object|null} - Object with properties: timestamp, level, message
 */
function parseLogLine(logLine) {
    // Split the log line into parts
    const parts = logLine.trim().split(' ');
    
    // Check if we have enough parts (at least date, time, level, and message)
    if (parts.length < 4) {
        return null;
    }
    
    // Extract components
    const timestamp = `${parts[0]} ${parts[1]}`; // Date + Time
    const level = parts[2];
    const message = parts.slice(3).join(' '); // Rejoin remaining parts as message
    
    return {
        timestamp: timestamp,
        level: level,
        message: message
    };
}

/**
 * Parse multiple log lines from a string or array.
 * 
 * @param {string|array} logData - String containing multiple log lines or array of log lines
 * @returns {array} - Array of objects, each representing a parsed log entry
 */
function parseLogs(logData) {
    // If logData is a string, split it into lines
    const lines = typeof logData === 'string' 
        ? logData.trim().split('\n') 
        : logData;
    
    const parsedLogs = [];
    
    // Parse each line
    for (const line of lines) {
        if (line.trim()) { // Skip empty lines
            const parsed = parseLogLine(line);
            if (parsed) {
                parsedLogs.push(parsed);
            }
        }
    }
    
    return parsedLogs;
}

/**
 * Count the occurrence of each log level.
 * 
 * @param {array} parsedLogs - Array of parsed log objects
 * @returns {object} - Object with log levels as keys and counts as values
 */
function countLogLevels(parsedLogs) {
    const levelCounts = {};
    
    for (const log of parsedLogs) {
        const level = log.level;
        if (levelCounts[level]) {
            levelCounts[level]++;
        } else {
            levelCounts[level] = 1;
        }
    }
    
    return levelCounts;
}

// Sample log data for demonstration
const sampleLogs = `
2025-10-09 10:15:23 INFO User login successful - user_id: 12345
2025-10-09 10:16:45 ERROR Database connection failed - error: timeout
2025-10-09 10:17:02 WARNING High memory usage detected - 85%
2025-10-09 10:18:30 INFO API request completed - endpoint: /api/users
2025-10-09 10:19:15 ERROR File not found - path: /data/config.json
2025-10-09 10:20:01 INFO User logout - user_id: 12345
2025-10-09 10:21:33 WARNING Disk space low - 15% remaining
2025-10-09 10:22:47 INFO Data backup completed successfully
`;

// Parse the logs
const parsedLogs = parseLogs(sampleLogs);

// Display parsed logs
console.log("=".repeat(80));
console.log("PARSED LOG ENTRIES");
console.log("=".repeat(80));
parsedLogs.forEach((log, index) => {
    console.log(`\nLog Entry ${index + 1}:`);
    console.log(`  Timestamp: ${log.timestamp}`);
    console.log(`  Level:     ${log.level}`);
    console.log(`  Message:   ${log.message}`);
});

// Count and display log level statistics
console.log("\n" + "=".repeat(80));
console.log("LOG LEVEL STATISTICS");
console.log("=".repeat(80));
const levelCounts = countLogLevels(parsedLogs);
Object.keys(levelCounts).sort().forEach(level => {
    console.log(`${level}: ${levelCounts[level]} occurrence(s)`);
});

console.log(`\nTotal log entries processed: ${parsedLogs.length}`);
