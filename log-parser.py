def parse_log_line(log_line):
    """Parse a single log line into a structured dictionary.
    
    Args:
        log_line: A string in format "YYYY-MM-DD HH:MM:SS LEVEL Message"
    
    Returns:
        Dictionary with keys: timestamp, level, message
    """
    # Split the log line into parts
    parts = log_line.strip().split(' ', 3)
    
    # Check if we have enough parts
    if len(parts) < 4:
        return None
    
    # Extract components
    timestamp = parts[0] + ' ' + parts[1]  # Date + Time
    level = parts[2]
    message = parts[3]
    
    return {
        'timestamp': timestamp,
        'level': level,
        'message': message
    }

def parse_logs(log_data):
    """Parse multiple log lines from a string or list.
    
    Args:
        log_data: String containing multiple log lines or list of log lines
    
    Returns:
        List of dictionaries, each representing a parsed log entry
    """
    # If log_data is a string, split it into lines
    if isinstance(log_data, str):
        lines = log_data.strip().split('\n')
    else:
        lines = log_data
    
    parsed_logs = []
    
    # Parse each line
    for line in lines:
        if line.strip():  # Skip empty lines
            parsed = parse_log_line(line)
            if parsed:
                parsed_logs.append(parsed)
    
    return parsed_logs

def count_log_levels(parsed_logs):
    """Count the occurrence of each log level.
    
    Args:
        parsed_logs: List of parsed log dictionaries
    
    Returns:
        Dictionary with log levels as keys and counts as values
    """
    level_counts = {}
    
    for log in parsed_logs:
        level = log['level']
        if level in level_counts:
            level_counts[level] += 1
        else:
            level_counts[level] = 1
    
    return level_counts

# Sample log data for demonstration
sample_logs = """
2025-10-09 10:15:23 INFO User login successful - user_id: 12345
2025-10-09 10:16:45 ERROR Database connection failed - error: timeout
2025-10-09 10:17:02 WARNING High memory usage detected - 85%
2025-10-09 10:18:30 INFO API request completed - endpoint: /api/users
2025-10-09 10:19:15 ERROR File not found - path: /data/config.json
2025-10-09 10:20:01 INFO User logout - user_id: 12345
2025-10-09 10:21:33 WARNING Disk space low - 15% remaining
2025-10-09 10:22:47 INFO Data backup completed successfully
"""

# Parse the logs
parsed_logs = parse_logs(sample_logs)

# Display parsed logs
print("=" * 80)
print("PARSED LOG ENTRIES")
print("=" * 80)
for i, log in enumerate(parsed_logs, 1):
    print(f"\nLog Entry {i}:")
    print(f"  Timestamp: {log['timestamp']}")
    print(f"  Level:     {log['level']}")
    print(f"  Message:   {log['message']}")

# Count and display log level statistics
print("\n" + "=" * 80)
print("LOG LEVEL STATISTICS")
print("=" * 80)
level_counts = count_log_levels(parsed_logs)
for level, count in sorted(level_counts.items()):
    print(f"{level}: {count} occurrence(s)")

print(f"\nTotal log entries processed: {len(parsed_logs)}")
