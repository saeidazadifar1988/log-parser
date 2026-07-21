from datetime import datetime, timedelta

# ===== EXISTING FUNCTIONS FROM TASK 1 =====

def parse_log_line(log_line):
    """Parse a single log line into a structured dictionary."""
    parts = log_line.strip().split(' ', 3)
    
    if len(parts) < 4:
        return None
    
    timestamp = parts[0] + ' ' + parts[1]
    level = parts[2]
    message = parts[3]
    
    return {
        'timestamp': timestamp,
        'level': level,
        'message': message
    }

def parse_logs(log_data):
    """Parse multiple log lines from a string or list."""
    if isinstance(log_data, str):
        lines = log_data.strip().split('\n')
    else:
        lines = log_data
    
    parsed_logs = []
    
    for line in lines:
        if line.strip():
            parsed = parse_log_line(line)
            if parsed:
                parsed_logs.append(parsed)
    
    return parsed_logs

def count_log_levels(parsed_logs):
    """Count the occurrence of each log level."""
    level_counts = {}
    
    for log in parsed_logs:
        level = log['level']
        if level in level_counts:
            level_counts[level] += 1
        else:
            level_counts[level] = 1
    
    return level_counts

# ===== NEW ENHANCED FUNCTIONS =====

def find_repeated_errors(parsed_logs):
    """Find error messages that appear multiple times.
    
    Args:
        parsed_logs: List of parsed log dictionaries
    
    Returns:
        Dictionary with error messages as keys and counts as values,
        sorted by count (most frequent first)
    """
    error_counts = {}
    
    # Count each error message
    for log in parsed_logs:
        if log['level'] == 'ERROR':
            message = log['message']
            if message in error_counts:
                error_counts[message] += 1
            else:
                error_counts[message] = 1
    
    # Sort by count in descending order
    sorted_errors = sorted(error_counts.items(), key=lambda x: x[1], reverse=True)
    
    return sorted_errors

def detect_error_spikes(parsed_logs, window_minutes=5, spike_threshold=3):
    """Detect time windows where multiple errors occur.
    
    Args:
        parsed_logs: List of parsed log dictionaries
        window_minutes: Size of the time window to check (default: 5 minutes)
        spike_threshold: Minimum number of errors to be considered a spike (default: 3)
    
    Returns:
        List of tuples: (start_time, end_time, error_count, error_messages)
    """
    # Filter only ERROR logs
    error_logs = [log for log in parsed_logs if log['level'] == 'ERROR']
    
    if len(error_logs) < spike_threshold:
        return []
    
    spikes = []
    
    # Check each error as a potential spike start
    for i in range(len(error_logs)):
        start_log = error_logs[i]
        start_time = datetime.strptime(start_log['timestamp'], '%Y-%m-%d %H:%M:%S')
        end_time = start_time + timedelta(minutes=window_minutes)
        
        # Count errors within the window
        errors_in_window = []
        for log in error_logs[i:]:
            log_time = datetime.strptime(log['timestamp'], '%Y-%m-%d %H:%M:%S')
            if log_time <= end_time:
                errors_in_window.append(log['message'])
            else:
                break
        
        # If we found a spike, record it
        if len(errors_in_window) >= spike_threshold:
            spikes.append((
                start_log['timestamp'],
                errors_in_window[-1] if errors_in_window else start_log['timestamp'],
                len(errors_in_window),
                errors_in_window
            ))
            # Skip ahead to avoid overlapping spike reports
            break
    
    return spikes

def generate_alert_report(parsed_logs):
    """Generate a comprehensive alert report for critical issues.
    
    Args:
        parsed_logs: List of parsed log dictionaries
    
    Returns:
        None (prints the report)
    """
    print("\n" + "=" * 80)
    print("CRITICAL ALERT REPORT")
    print("=" * 80)
    
    # Find repeated errors
    repeated_errors = find_repeated_errors(parsed_logs)
    
    print("\n🔴 TOP 3 MOST FREQUENT ERRORS:")
    print("-" * 80)
    if repeated_errors:
        for i, (error_msg, count) in enumerate(repeated_errors[:3], 1):
            print(f"{i}. [{count} occurrences] {error_msg}")
    else:
        print("No errors detected.")
    
    # Detect error spikes
    spikes = detect_error_spikes(parsed_logs)
    
    print("\n⚡ ERROR SPIKES DETECTED:")
    print("-" * 80)
    if spikes:
        for start, end, count, messages in spikes:
            print(f"Time Window: {start} → {end}")
            print(f"Error Count: {count} errors in 5 minutes")
            print(f"Errors:")
            for msg in messages:
                print(f"  - {msg}")
            print()
    else:
        print("No error spikes detected.")
    
    # Overall statistics
    level_counts = count_log_levels(parsed_logs)
    error_count = level_counts.get('ERROR', 0)
    total_logs = len(parsed_logs)
    error_rate = (error_count / total_logs * 100) if total_logs > 0 else 0
    
    print(f"📊 OVERALL STATISTICS:")
    print("-" * 80)
    print(f"Total Errors: {error_count}")
    print(f"Error Rate: {error_rate:.1f}%")
    print(f"Total Logs: {total_logs}")

# Sample log data with error patterns for demonstration
sample_logs_with_patterns = """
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
"""

# Parse the logs
parsed_logs = parse_logs(sample_logs_with_patterns)

# Display parsed logs summary
print("=" * 80)
print("LOG PARSING COMPLETED")
print("=" * 80)
print(f"Total log entries processed: {len(parsed_logs)}")

level_counts = count_log_levels(parsed_logs)
for level, count in sorted(level_counts.items()):
    print(f"{level}: {count} occurrence(s)")

# Generate the alert report
generate_alert_report(parsed_logs)
