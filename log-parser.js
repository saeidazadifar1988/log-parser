// ===== EXISTING FUNCTIONS FROM TASK 1 =====

function parseLogLine(logLine) {
    /**Parse a single log line into a structured object.*/
    const parts = logLine.trim().split(' ');
    
    if (parts.length < 4) {
        return null;
    }
    
    const timestamp = `${parts[0]} ${parts[1]}`;
    const level = parts[2];
    const message = parts.slice(3).join(' ');
    
    return {
        timestamp: timestamp,
        level: level,
        message: message
    };
}

function parseLogs(logData) {
    /**Parse multiple log lines from a string or array.*/
    const lines = typeof logData === 'string' 
        ? logData.trim().split('\n') 
        : logData;
    
    const parsedLogs = [];
    
    for (const line of lines) {
        if (line.trim()) {
            const parsed = parseLogLine(line);
            if (parsed) {
                parsedLogs.push(parsed);
            }
        }
    }
    
    return parsedLogs;
}

function countLogLevels(parsedLogs) {
    /**Count the occurrence of each log level.*/
    const levelCounts = {};
    
    for (const log of parsedLogs) {
        const level = log.level;
        levelCounts[level] = (levelCounts[level] || 0) + 1;
    }
    
    return levelCounts;
}

// ===== NEW ENHANCED FUNCTIONS =====

/**
 * Find error messages that appear multiple times.
 * 
 * @param {array} parsedLogs - Array of parsed log objects
 * @returns {array} - Array of [error_message, count] tuples, sorted by count (most frequent first)
 */
function findRepeatedErrors(parsedLogs) {
    const errorCounts = {};
    
    // Count each error message
    for (const log of parsedLogs) {
        if (log.level === 'ERROR') {
            const message = log.message;
            errorCounts[message] = (errorCounts[message] || 0) + 1;
        }
    }
    
    // Convert to array and sort by count in descending order
    const sortedErrors = Object.entries(errorCounts)
        .sort((a, b) => b[1] - a[1]);
    
    return sortedErrors;
}

/**
 * Detect time windows where multiple errors occur.
 * 
 * @param {array} parsedLogs - Array of parsed log objects
 * @param {number} windowMinutes - Size of the time window to check (default: 5 minutes)
 * @param {number} spikeThreshold - Minimum number of errors to be considered a spike (default: 3)
 * @returns {array} - Array of spike objects with start_time, end_time, count, and messages
 */
function detectErrorSpikes(parsedLogs, windowMinutes = 5, spikeThreshold = 3) {
    // Filter only ERROR logs
    const errorLogs = parsedLogs.filter(log => log.level === 'ERROR');
    
    if (errorLogs.length < spikeThreshold) {
        return [];
    }
    
    const spikes = [];
    
    // Check each error as a potential spike start
    for (let i = 0; i < errorLogs.length; i++) {
        const startLog = errorLogs[i];
        const startTime = new Date(startLog.timestamp);
        const endTime = new Date(startTime.getTime() + windowMinutes * 60000);
        
        // Count errors within the window
        const errorsInWindow = [];
        for (let j = i; j < errorLogs.length; j++) {
            const logTime = new Date(errorLogs[j].timestamp);
            if (logTime <= endTime) {
                errorsInWindow.push(errorLogs[j].message);
            } else {
                break;
            }
        }
        
        // If we found a spike, record it
        if (errorsInWindow.length >= spikeThreshold) {
            spikes.push({
                startTime: startLog.timestamp,
                endTime: errorLogs[i + errorsInWindow.length - 1]?.timestamp || startLog.timestamp,
                count: errorsInWindow.length,
                messages: errorsInWindow
            });
            // Skip ahead to avoid overlapping spike reports
            break;
        }
    }
    
    return spikes;
}

/**
 * Generate a comprehensive alert report for critical issues.
 * 
 * @param {array} parsedLogs - Array of parsed log objects
 */
function generateAlertReport(parsedLogs) {
    console.log("\n" + "=".repeat(80));
    console.log("CRITICAL ALERT REPORT");
    console.log("=".repeat(80));
    
    // Find repeated errors
    const repeatedErrors = findRepeatedErrors(parsedLogs);
    
    console.log("\n🔴 TOP 3 MOST FREQUENT ERRORS:");
    console.log("-".repeat(80));
    if (repeatedErrors.length > 0) {
        repeatedErrors.slice(0, 3).forEach((error, index) => {
            const [errorMsg, count] = error;
            console.log(`${index + 1}. [${count} occurrences] ${errorMsg}`);
        });
    } else {
        console.log("No errors detected.");
    }
    
    // Detect error spikes
    const spikes = detectErrorSpikes(parsedLogs);
    
    console.log("\n⚡ ERROR SPIKES DETECTED:");
    console.log("-".repeat(80));
    if (spikes.length > 0) {
        spikes.forEach(spike => {
            console.log(`Time Window: ${spike.startTime} → ${spike.endTime}`);
            console.log(`Error Count: ${spike.count} errors in 5 minutes`);
            console.log(`Errors:`);
            spike.messages.forEach(msg => {
                console.log(`  - ${msg}`);
            });
            console.log();
        });
    } else {
        console.log("No error spikes detected.");
    }
    
    // Overall statistics
    const levelCounts = countLogLevels(parsedLogs);
    const errorCount = levelCounts['ERROR'] || 0;
    const totalLogs = parsedLogs.length;
    const errorRate = totalLogs > 0 ? (errorCount / totalLogs * 100) : 0;
    
    console.log(`📊 OVERALL STATISTICS:`);
    console.log("-".repeat(80));
    console.log(`Total Errors: ${errorCount}`);
    console.log(`Error Rate: ${errorRate.toFixed(1)}%`);
    console.log(`Total Logs: ${totalLogs}`);
}

// Sample log data with error patterns for demonstration
const sampleLogsWithPatterns = `
2025-10-09 10:15:23 INFO User login successful - user_id: 12345
2025-10-09 10:16:45 ERROR Database connection failed - error: timeout
2025-10-09 10:17:02 WARNING High memory usage detected - 85%
2025-10-09 10:17:30 ERROR Database connection failed - error: timeout
2025-10-09 10:18:15 ERROR File not found - path: /data/config.json
2025-10-09 10:18:45 ERROR Database connection failed - error: timeout
2025-10-09 10:19:20 ERROR Authentication service unavailable
2025-10-09 10:19:45 ERROR Authentication service unavailable
2025-10-09 10:20:01 INFO User logout - user_id: 12345
2025-10-09 10:21:33 WARNING Disk space low - 15% remaining
2025-10-09 10:22:47 INFO Data backup completed successfully
2025-10-09 10:25:10 ERROR Database connection failed - error: timeout
`;

// Parse the logs
const parsedLogs = parseLogs(sampleLogsWithPatterns);

// Display parsed logs summary
console.log("=".repeat(80));
console.log("LOG PARSING COMPLETED");
console.log("=".repeat(80));
console.log(`Total log entries processed: ${parsedLogs.length}`);

const levelCounts = countLogLevels(parsedLogs);
Object.keys(levelCounts).sort().forEach(level => {
    console.log(`${level}: ${levelCounts[level]} occurrence(s)`);
});

// Generate the alert report
generateAlertReport(parsedLogs);
