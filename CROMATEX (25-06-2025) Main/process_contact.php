<?php
// Set content type to JSON
header('Content-Type: application/json');

// Your reCAPTCHA secret key
$recaptcha_secret = "6LdfQXcrAAAAAL0AgIFzWmBM8p8_v7tfw1gocaQQ";

// Get the reCAPTCHA response
$recaptcha_response = $_POST['g-recaptcha-response'] ?? '';

// Verify the reCAPTCHA response
$verify = file_get_contents("https://www.google.com/recaptcha/api/siteverify?secret={$recaptcha_secret}&response={$recaptcha_response}&remoteip={$_SERVER['REMOTE_ADDR']}");
$captcha_response = json_decode($verify);

// Check if reCAPTCHA verification was successful
if (!$captcha_response->success) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'reCAPTCHA verification failed. Please try again.'
    ]);
    exit;
}

// If we got here, reCAPTCHA is valid
// Now process your form data
try {
    // Get form data
    $name = trim($_POST['name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $company = trim($_POST['company'] ?? '');
    $country = trim($_POST['country'] ?? '');
    $enquiry_about = trim($_POST['enquiry-about'] ?? '');
    $subject = trim($_POST['subject'] ?? '');
    $message = trim($_POST['message'] ?? '');
    
    // Validate required fields
    $required = ['name', 'email', 'phone', 'message'];
    $missing = [];
    foreach ($required as $field) {
        if (empty($_POST[$field])) {
            $missing[] = $field;
        }
    }
    
    if (!empty($missing)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Please fill in all required fields.',
            'missing' => $missing
        ]);
        exit;
    }
    
    // Validate email format
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'Please enter a valid email address.'
        ]);
        exit;
    }
    
    // Sanitize input
    $name = filter_var($name, FILTER_SANITIZE_STRING);
    $email = filter_var($email, FILTER_SANITIZE_EMAIL);
    $phone = filter_var($phone, FILTER_SANITIZE_STRING);
    $company = filter_var($company, FILTER_SANITIZE_STRING);
    $country = filter_var($country, FILTER_SANITIZE_STRING);
    $enquiry_about = filter_var($enquiry_about, FILTER_SANITIZE_STRING);
    $subject = filter_var($subject, FILTER_SANITIZE_STRING);
    $message = filter_var($message, FILTER_SANITIZE_STRING);
    
    // Process the form (example: send email)
    $to = "your-email@example.com"; // TODO: Replace with your email
    $email_subject = "New Contact Form Submission: " . (!empty($subject) ? $subject : "General Enquiry");
    
    $email_body = "You have received a new message from your website contact form.\n\n" .
        "Name: $name\n" .
        "Email: $email\n" .
        "Phone: $phone\n" .
        "Company: $company\n" .
        "Country: $country\n" .
        "Enquiry About: $enquiry_about\n" .
        "Message:\n$message\n";
    
    $headers = "From: $email\r\n";
    $headers .= "Reply-To: $email\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();
    
    // Create logs directory if it doesn't exist
    if (!file_exists('logs')) {
        mkdir('logs', 0755, true);
    }
    
    // Log the submission
    $log_entry = "[" . date('Y-m-d H:i:s') . "] New form submission\n" . 
                "IP: {$_SERVER['REMOTE_ADDR']}\n" .
                "User Agent: {$_SERVER['HTTP_USER_AGENT']}\n" .
                $email_body . "\n";
    
    file_put_contents('logs/contact_form.log', $log_entry, FILE_APPEND);
    
    // Try to send email
    $mail_sent = @mail($to, $email_subject, $email_body, $headers);
    
    if ($mail_sent) {
        // Return success response
        echo json_encode([
            'success' => true,
            'message' => 'Thank you! Your message has been sent successfully.'
        ]);
    } else {
        throw new Exception('Failed to send email');
    }
    
} catch (Exception $e) {
    error_log('Contact form error: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'An error occurred while processing your request. Please try again later.'
    ]);
}
