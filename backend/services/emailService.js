const nodemailer = require('nodemailer');
const User = require('../models/User');
const FeeStructure = require('../models/FeeStructure');

// Email transporter configuration
const createTransporter = () => {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER || 'your-email@gmail.com',
            pass: process.env.EMAIL_PASS || 'your-app-password'
        }
    });
};

// Send fee addition notification to specific students
const sendFeeAdditionNotification = async (feeData, students = null) => {
    try {
        const transporter = createTransporter();
        
        // Get all students if none provided (fallback for backward compatibility)
        if (!students) {
            students = await User.find({ role: 'Student', isActive: true });
        }
        
        // Create email content
        const emailContent = {
            from: process.env.EMAIL_USER || 'your-email@gmail.com',
            subject: `New Fee Added: ${feeData.name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">ICMS Fee Notification</h1>
                        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">New Fee Added to Your Account</p>
                    </div>
                    
                    <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <div style="background: #f8f9fa; padding: 20px; border-left: 4px solid #667eea; margin-bottom: 25px;">
                            <h2 style="color: #333; margin: 0 0 15px 0; font-size: 24px;">${feeData.name}</h2>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                <div>
                                    <p style="margin: 0; color: #666; font-size: 14px;">Amount</p>
                                    <p style="margin: 5px 0 0 0; color: #333; font-size: 20px; font-weight: bold;">₹${feeData.amount.toLocaleString()}</p>
                                </div>
                                <div>
                                    <p style="margin: 0; color: #666; font-size: 14px;">Due Date</p>
                                    <p style="margin: 5px 0 0 0; color: #333; font-size: 16px; font-weight: bold;">${new Date(feeData.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                            <p style="margin: 0; color: #856404; font-size: 16px;">
                                <strong>⚠️ Important:</strong> Please pay this fee before the due date to avoid late payment charges.
                            </p>
                        </div>
                        
                        ${feeData.description ? `
                        <div style="margin-bottom: 25px;">
                            <h3 style="color: #333; margin: 0 0 10px 0; font-size: 18px;">Description</h3>
                            <p style="margin: 0; color: #666; line-height: 1.6;">${feeData.description}</p>
                        </div>
                        ` : ''}
                        
                        <div style="text-align: center; margin-top: 30px;">
                            <a href="http://localhost:3000/student/fees" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                                View Fee Details
                            </a>
                        </div>
                    </div>
                    
                    <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                        <p>This is an automated notification from ICMS. Please do not reply to this email.</p>
                        <p>If you have any questions, contact the administration office.</p>
                    </div>
                </div>
            `
        };

        // Send emails to all students
        const emailPromises = students.map(student => {
            return transporter.sendMail({
                ...emailContent,
                to: student.email,
                html: emailContent.html.replace(
                    '<p style="margin: 0; color: #856404; font-size: 16px;">',
                    `<p style="margin: 0; color: #856404; font-size: 16px;">Dear <strong>${student.name}</strong>,<br><br>`
                )
            });
        });

        await Promise.all(emailPromises);
        console.log(`Fee addition notifications sent to ${students.length} students`);
        
        return {
            success: true,
            message: `Notifications sent to ${students.length} students`
        };
    } catch (error) {
        console.error('Error sending fee addition notifications:', error);
        return {
            success: false,
            message: 'Failed to send notifications',
            error: error.message
        };
    }
};

// Send due date reminder to specific students for a specific fee
const sendDueDateReminder = async (feeId, students = null) => {
    try {
        const transporter = createTransporter();
        
        // Get fee details
        const fee = await FeeStructure.findById(feeId);
        if (!fee) {
            throw new Error('Fee not found');
        }
        
        // If students not provided, fallback to finding students with unpaid/partial status for this fee structure
        if (!students) {
            const FeePayment = require('../models/FeePayment');
            const targetPayments = await FeePayment.find({
                feeStructure: feeId,
                paymentStatus: { $in: ['unpaid', 'partial'] }
            }).populate('student');
            students = targetPayments.map(p => p.student).filter(s => s && s.isActive);
        }

        if (students.length === 0) {
            console.log(`No students need reminders for fee: ${fee.name}`);
            return {
                success: true,
                message: 'No unpaid students found for this fee'
            };
        }
        
        // Create email content
        const emailContent = {
            from: process.env.EMAIL_USER || 'your-email@gmail.com',
            subject: `⚠️ Fee Due Date Reminder: ${fee.name}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">⚠️ Fee Due Date Reminder</h1>
                        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Payment Due Today</p>
                    </div>
                    
                    <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                        <div style="background: #fff3cd; border-left: 4px solid #ff6b6b; padding: 20px; margin-bottom: 25px;">
                            <h2 style="color: #333; margin: 0 0 15px 0; font-size: 24px;">${fee.name}</h2>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                                <div>
                                    <p style="margin: 0; color: #666; font-size: 14px;">Amount Due</p>
                                    <p style="margin: 5px 0 0 0; color: #ff6b6b; font-size: 20px; font-weight: bold;">₹${fee.amount.toLocaleString()}</p>
                                </div>
                                <div>
                                    <p style="margin: 0; color: #666; font-size: 14px;">Due Date</p>
                                    <p style="margin: 5px 0 0 0; color: #ff6b6b; font-size: 16px; font-weight: bold;">TODAY - ${new Date(fee.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                </div>
                            </div>
                        </div>
                        
                        <div style="background: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                            <p style="margin: 0; color: #721c24; font-size: 16px;">
                                <strong>🚨 Urgent:</strong> This fee is due today! Please make the payment immediately to avoid late payment charges and service interruptions.
                            </p>
                        </div>
                        
                        <div style="background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 5px; margin-bottom: 25px;">
                            <h3 style="color: #155724; margin: 0 0 10px 0; font-size: 16px;">💳 Payment Options:</h3>
                            <ul style="margin: 0; padding-left: 20px; color: #155724;">
                                <li>Online payment through student portal</li>
                                <li>Cash payment at administration office</li>
                                <li>Bank transfer to college account</li>
                                <li>UPI payment</li>
                            </ul>
                        </div>
                        
                        <div style="text-align: center; margin-top: 30px;">
                            <a href="http://localhost:3000/student/fees" style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                                Pay Now
                            </a>
                        </div>
                    </div>
                    
                    <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                        <p>This is an automated reminder from ICMS. Please do not reply to this email.</p>
                        <p>If you have already paid, please disregard this message.</p>
                    </div>
                </div>
            `
        };

        // Send emails to all students
        const emailPromises = students.map(student => {
            return transporter.sendMail({
                ...emailContent,
                to: student.email,
                html: emailContent.html.replace(
                    '<p style="margin: 0; color: #721c24; font-size: 16px;">',
                    `<p style="margin: 0; color: #721c24; font-size: 16px;">Dear <strong>${student.name}</strong>,<br><br>`
                )
            });
        });

        await Promise.all(emailPromises);
        console.log(`Due date reminders sent to ${students.length} students for fee: ${fee.name}`);
        
        return {
            success: true,
            message: `Due date reminders sent to ${students.length} students`
        };
    } catch (error) {
        console.error('Error sending due date reminders:', error);
        return {
            success: false,
            message: 'Failed to send reminders',
            error: error.message
        };
    }
};

// Schedule daily check for due dates and pending dues
const scheduleDueDateChecks = () => {
    const cron = require('node-cron');
    
    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
        console.log('Running daily fee status checks and sending reminders...');
        
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const FeePayment = require('../models/FeePayment');
            const { updateStudentFeeStatus } = require('../controllers/feePaymentController');

            // Find all pending payments
            const pendingPayments = await FeePayment.find({
                paymentStatus: { $in: ['unpaid', 'partial', 'overdue'] },
                balanceAmount: { $gt: 0 }
            }).populate('feeStructure').populate('student');

            console.log(`Found ${pendingPayments.length} total pending fee payments.`);

            const studentDuesMap = new Map();
            const studentsToUpdateStatus = new Set();

            for (const payment of pendingPayments) {
                // Ignore missing populates
                if (!payment.student || !payment.feeStructure) continue;
                if (!payment.student.isActive) continue;

                // 1. Check if due date is reached and status needs to be marked overdue
                const dueDate = new Date(payment.dueDate);
                dueDate.setHours(0, 0, 0, 0);
                
                // If it is due today or earlier, and is not already considered overdue
                if (dueDate <= today && payment.paymentStatus !== 'overdue') {
                    payment.paymentStatus = 'overdue';
                    await payment.save();
                    studentsToUpdateStatus.add(payment.student._id.toString());
                }

                // Group by student for daily reminder
                const studentId = payment.student._id.toString();
                if (!studentDuesMap.has(studentId)) {
                    studentDuesMap.set(studentId, {
                        student: payment.student,
                        payments: []
                    });
                }
                studentDuesMap.get(studentId).payments.push(payment);
            }

            // 2. Restrict access for newly overdue students
            for (const studentId of studentsToUpdateStatus) {
                await updateStudentFeeStatus(studentId);
            }

            // 3. Send daily reminder emails listing outstanding payments
            const transporter = createTransporter();
            for (const { student, payments } of studentDuesMap.values()) {
                const hasUrgent = payments.some(p => {
                    const dd = new Date(p.dueDate);
                    dd.setHours(0, 0, 0, 0);
                    return dd <= today;
                });

                const paymentListHtml = payments.map(p => {
                    const isUrgent = new Date(p.dueDate) <= today;
                    return `
                    <div style="background: ${isUrgent ? '#fff3cd' : '#f8f9fa'}; padding: 15px; border-left: 4px solid ${isUrgent ? '#ff6b6b' : '#3b82f6'}; margin-bottom: 15px;">
                        <h4 style="margin: 0 0 10px 0; color: #333;">${p.feeStructure.name}</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                            <div>
                                <strong style="color: #666;">Balance:</strong>
                                <span style="color: ${isUrgent ? '#ff6b6b' : '#333'}; font-weight: bold;">₹${p.balanceAmount.toLocaleString()}</span>
                            </div>
                            <div>
                                <strong style="color: #666;">Due Date:</strong>
                                <span>${new Date(p.dueDate).toLocaleDateString('en-IN')}</span>
                            </div>
                            <div>
                                <strong style="color: #666;">Status:</strong>
                                <span>${p.paymentStatus.toUpperCase()}</span>
                            </div>
                        </div>
                    </div>
                    `;
                }).join('');

                const emailContent = {
                    from: process.env.EMAIL_USER || 'your-email@gmail.com',
                    to: student.email,
                    subject: hasUrgent ? '⚠️ URGENT: Overdue Fees Notice & Portal Restriction' : 'Daily Fee Reminder: Pending Dues',
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                            <div style="background: linear-gradient(135deg, ${hasUrgent ? '#ff6b6b 0%, #ee5a24' : '#667eea 0%, #764ba2'} 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                                <h1 style="color: white; margin: 0; font-size: 24px;">${hasUrgent ? 'Action Required: Pending Dues' : 'Fee Reminder'}</h1>
                            </div>
                            
                            <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #eee;">
                                <p>Dear <strong>${student.name}</strong>,</p>
                                <p>This is your daily reminder regarding outstanding fee payments on your account.</p>
                                
                                ${hasUrgent ? `
                                <div style="background: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; border-radius: 5px; margin: 20px 0;">
                                    <p style="margin: 0; color: #721c24;">
                                        <strong>🚨 Notice:</strong> One or more fees have reached or passed their due date. 
                                        Your portal access has been restricted pending clearance of these dues. Please make a payment immediately to restore full access.
                                    </p>
                                </div>
                                ` : ''}

                                <h3 style="color: #333; margin-top: 25px;">Outstanding Payments Summary</h3>
                                ${paymentListHtml}
                                
                                <div style="text-align: center; margin-top: 30px;">
                                    <a href="http://localhost:3000/student/fees" style="background: ${hasUrgent ? '#ee5a24' : '#667eea'}; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                                        Pay Dues Online
                                    </a>
                                </div>
                            </div>
                        </div>
                    `
                };

                await transporter.sendMail(emailContent);
            }
            
            console.log(`Daily fee reminders processed and sent to ${studentDuesMap.size} students.`);
            
        } catch (error) {
            console.error('Error in daily fee check:', error);
        }
    });
    
    console.log('Daily fee reminder and overdue checker scheduled to run at 9:00 AM');
};

// Send account creation email with login details
const sendUserRegistrationEmail = async (userData, plainPassword) => {
    try {
        const transporter = createTransporter();
        
        const emailContent = {
            from: process.env.EMAIL_USER || 'your-email@gmail.com',
            subject: 'Welcome to ICMS - Your Account Details',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                    <div style="background: linear-gradient(135deg, #4ade80 0%, #3b82f6 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                        <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to ICMS!</h1>
                        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your account has been created successfully</p>
                    </div>
                    
                    <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border: 1px solid #eee;">
                        <p style="font-size: 16px;">Dear <strong>${userData.name}</strong>,</p>
                        <p style="font-size: 16px; line-height: 1.6;">
                            An administrator has added you to the Integrated College Management System (ICMS).
                            Please find your login credentials below:
                        </p>
                        
                        <div style="background: #f8f9fa; border-left: 4px solid #3b82f6; padding: 20px; margin: 25px 0;">
                            <p style="margin: 0 0 10px 0; font-size: 16px;"><strong>Role:</strong> ${userData.role}</p>
                            <p style="margin: 0 0 10px 0; font-size: 16px;"><strong>Email (Username):</strong> ${userData.email}</p>
                            <p style="margin: 0; font-size: 16px;"><strong>Password:</strong> ${plainPassword}</p>
                        </div>
                        
                        <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin-bottom: 25px;">
                            <p style="margin: 0; color: #856404; font-size: 14px;">
                                <strong>⚠️ Security Notice:</strong> We highly recommend changing your password after your first login.
                            </p>
                        </div>
                        
                        <div style="text-align: center; margin-top: 30px;">
                            <a href="http://localhost:3000/login" style="background: linear-gradient(135deg, #4ade80 0%, #3b82f6 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
                                Login Now
                            </a>
                        </div>
                    </div>
                    
                    <div style="text-align: center; padding: 20px; color: #666; font-size: 12px;">
                        <p>This is an automated notification from ICMS. Please do not reply to this email.</p>
                        <p>If you have any questions, please contact the administration office.</p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail({
            ...emailContent,
            to: userData.email
        });

        console.log(`Registration email sent successfully to ${userData.email}`);
        return { success: true };
    } catch (error) {
        console.error('Error sending registration email:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendFeeAdditionNotification,
    sendDueDateReminder,
    scheduleDueDateChecks,
    sendUserRegistrationEmail
};
