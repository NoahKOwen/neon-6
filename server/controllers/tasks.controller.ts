import { Request, Response } from 'express';
import { db } from '../db';
import { taskTemplates, taskSubmissions, xnrtWallets, loyaltyScores, users, dailyTaskSubmissions, userStats } from '../../shared/schema';
import { eq, and, desc, gte, lte, sql, inArray } from 'drizzle-orm';
import { z } from 'zod';
import { AuditService } from '../services/auditService';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    id?: number;
    email: string;
    role: string;
  };
}

// Get all active tasks for users
export async function getActiveTasks(req: Request, res: Response) {
  try {
    const tasks = await db
      .select()
      .from(taskTemplates)
      .where(eq(taskTemplates.isActive, true))
      .orderBy(desc(taskTemplates.createdAt));

    res.json({
      success: true,
      data: tasks
    });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch tasks'
    });
  }
}

// Submit a task (auto-submit on button click)
export async function submitTask(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    const taskId = parseInt(req.params.id);

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
    }

    if (!taskId || isNaN(taskId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid task ID'
      });
    }

    // Check if task exists and is active
    const task = await db
      .select()
      .from(taskTemplates)
      .where(and(
        eq(taskTemplates.id, taskId),
        eq(taskTemplates.isActive, true)
      ))
      .limit(1);

    if (task.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Task not found or inactive'
      });
    }

    const taskData = task[0];
    const now = new Date();

    // Check if task is within the allowed date range
    if (taskData.startDate && new Date(taskData.startDate) > now) {
      return res.status(400).json({
        success: false,
        error: 'Task has not started yet'
      });
    }

    if (taskData.endDate && new Date(taskData.endDate) < now) {
      return res.status(400).json({
        success: false,
        error: 'Task deadline has passed'
      });
    }

    // Check daily submission limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaySubmissions = await db
      .select()
      .from(taskSubmissions)
      .where(and(
        eq(taskSubmissions.taskId, taskId),
        eq(taskSubmissions.userId, userId),
        gte(taskSubmissions.submittedAt, today),
        lte(taskSubmissions.submittedAt, tomorrow)
      ));

    const dailyLimit = taskData.dailyLimit || 1;
    if (todaySubmissions.length >= dailyLimit) {
      return res.status(400).json({
        success: false,
        error: `Daily limit reached. You can only submit this task ${dailyLimit} time(s) per day.`
      });
    }

    // Check if user already submitted this task (for tasks with dailyLimit = 1)
    if (dailyLimit === 1) {
      const existingSubmission = await db
        .select()
        .from(taskSubmissions)
        .where(and(
          eq(taskSubmissions.taskId, taskId),
          eq(taskSubmissions.userId, userId)
        ))
        .limit(1);

      if (existingSubmission.length > 0) {
        return res.status(400).json({
          success: false,
          error: 'Task already submitted'
        });
      }
    }

    // Create task submission
    const submission = await db
      .insert(taskSubmissions)
      .values({
        taskId,
        userId,
        status: 'pending'
      })
      .returning();

    res.json({
      success: true,
      message: 'Task submitted successfully',
      data: submission[0]
    });
  } catch (error) {
    console.error('Error submitting task:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit task'
    });
  }
}

// Get user's task submission history
export async function getUserTaskHistory(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'User not authenticated'
      });
    }

    const submissions = await db
      .select({
        id: taskSubmissions.id,
        taskId: taskSubmissions.taskId,
        submittedAt: taskSubmissions.submittedAt,
        status: taskSubmissions.status,
        adminNote: taskSubmissions.adminNote,
        processedAt: taskSubmissions.processedAt,
        taskTitle: taskTemplates.title,
        taskDescription: taskTemplates.description,
        rewardAmount: taskTemplates.rewardAmount,
        rewardType: taskTemplates.rewardType
      })
      .from(taskSubmissions)
      .innerJoin(taskTemplates, eq(taskSubmissions.taskId, taskTemplates.id))
      .where(eq(taskSubmissions.userId, userId))
      .orderBy(desc(taskSubmissions.submittedAt));

    res.json({
      success: true,
      data: submissions
    });
  } catch (error) {
    console.error('Error fetching user task history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch task history'
    });
  }
}

// Admin: Get all task submissions
export async function getAllTaskSubmissions(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId, taskId, status } = req.query;

    // Apply filters
    const conditions = [];
    if (userId) {
      conditions.push(eq(taskSubmissions.userId, parseInt(userId as string)));
    }
    if (taskId) {
      conditions.push(eq(taskSubmissions.taskId, parseInt(taskId as string)));
    }
    if (status) {
      conditions.push(eq(taskSubmissions.status, status as string));
    }

    const baseQuery = db
      .select({
        id: taskSubmissions.id,
        taskId: taskSubmissions.taskId,
        userId: taskSubmissions.userId,
        submittedAt: taskSubmissions.submittedAt,
        status: taskSubmissions.status,
        adminNote: taskSubmissions.adminNote,
        processedAt: taskSubmissions.processedAt,
        processedBy: taskSubmissions.processedBy,
        taskTitle: taskTemplates.title,
        taskDescription: taskTemplates.description,
        rewardAmount: taskTemplates.rewardAmount,
        rewardType: taskTemplates.rewardType,
        userEmail: users.email
      })
      .from(taskSubmissions)
      .innerJoin(taskTemplates, eq(taskSubmissions.taskId, taskTemplates.id))
      .innerJoin(users, eq(taskSubmissions.userId, users.id));

    const query = conditions.length > 0 
      ? baseQuery.where(and(...conditions))
      : baseQuery;

    const submissions = await query.orderBy(desc(taskSubmissions.submittedAt));

    res.json({
      success: true,
      data: submissions
    });
  } catch (error) {
    console.error('Error fetching task submissions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch task submissions'
    });
  }
}

// Admin: Approve or reject a task submission
export async function processTaskSubmission(req: AuthenticatedRequest, res: Response) {
  try {
    const submissionId = parseInt(req.params.id);
    const { status, adminNote } = req.body;
    const adminId = req.user?.userId || req.user?.id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        error: 'Admin not authenticated'
      });
    }

    // Validate status
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Status must be either "approved" or "rejected"'
      });
    }

    // Get submission details
    const submission = await db
      .select({
        id: taskSubmissions.id,
        taskId: taskSubmissions.taskId,
        userId: taskSubmissions.userId,
        status: taskSubmissions.status,
        rewardAmount: taskTemplates.rewardAmount,
        rewardType: taskTemplates.rewardType,
        taskTitle: taskTemplates.title
      })
      .from(taskSubmissions)
      .innerJoin(taskTemplates, eq(taskSubmissions.taskId, taskTemplates.id))
      .where(eq(taskSubmissions.id, submissionId))
      .limit(1);

    if (submission.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Task submission not found'
      });
    }

    const submissionData = submission[0];

    // Check if already processed
    if (submissionData.status !== 'pending') {
      return res.status(400).json({
        success: false,
        error: 'Task submission already processed'
      });
    }

    // Update submission status
    await db
      .update(taskSubmissions)
      .set({
        status,
        adminNote,
        processedAt: new Date(),
        processedBy: adminId
      })
      .where(eq(taskSubmissions.id, submissionId));

    // If approved, distribute rewards and update loyalty points
    if (status === 'approved') {
      // Get task details for loyalty points
      const taskDetails = await db
        .select()
        .from(taskTemplates)
        .where(eq(taskTemplates.id, submissionData.taskId))
        .limit(1);

      const loyaltyPointsToAdd = taskDetails[0]?.loyaltyPoints || 5;

      // Distribute XNRT rewards
      if (submissionData.rewardType === 'XNRT') {
        const existingWallet = await db
          .select()
          .from(xnrtWallets)
          .where(eq(xnrtWallets.userId, submissionData.userId))
          .limit(1);

        if (existingWallet.length === 0) {
          await db
            .insert(xnrtWallets)
            .values({
              userId: submissionData.userId,
              balance: submissionData.rewardAmount
            });
        } else {
          await db
            .update(xnrtWallets)
            .set({
              balance: (existingWallet[0]?.balance || 0) + submissionData.rewardAmount
            })
            .where(eq(xnrtWallets.userId, submissionData.userId));
        }
      }

      // Update user stats with loyalty points and task completion
      const existingStats = await db
        .select()
        .from(userStats)
        .where(eq(userStats.userId, submissionData.userId))
        .limit(1);

      if (existingStats.length === 0) {
        await db
          .insert(userStats)
          .values({
            userId: submissionData.userId,
            loyaltyPoints: loyaltyPointsToAdd,
            totalTasksCompleted: 1,
            lastActivityDate: new Date(),
            updatedAt: new Date()
          });
      } else {
        await db
          .update(userStats)
          .set({
            loyaltyPoints: (existingStats[0].loyaltyPoints || 0) + loyaltyPointsToAdd,
            totalTasksCompleted: (existingStats[0].totalTasksCompleted || 0) + 1,
            lastActivityDate: new Date(),
            updatedAt: new Date()
          })
          .where(eq(userStats.userId, submissionData.userId));
      }
    }

    // Log task approval/rejection for audit trail
    await AuditService.log(req, {
      userId: submissionData.userId,
      adminId: adminId,
      action: status === 'approved' ? 'task_approved' : 'task_rejected',
      entityType: 'task_submission',
      entityId: submissionId,
      details: {
        taskTitle: submissionData.taskTitle,
        rewardAmount: submissionData.rewardAmount,
        rewardType: submissionData.rewardType,
        adminNote: adminNote,
        rewardDistributed: status === 'approved'
      },
      success: true
    });

    res.json({
      success: true,
      message: `Task ${status} successfully`,
      data: {
        submissionId,
        status,
        rewardDistributed: status === 'approved',
        rewardAmount: submissionData.rewardAmount,
        rewardType: submissionData.rewardType
      }
    });
  } catch (error) {
    console.error('Error processing task submission:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process task submission'
    });
  }
}

// Admin: Create new task template
export async function createTaskTemplate(req: Request, res: Response) {
  try {
    const { title, description, link, rewardAmount, rewardType } = req.body;

    // Validate input
    if (!title || !description || !link) {
      return res.status(400).json({
        success: false,
        error: 'Title, description, and link are required'
      });
    }

    const task = await db
      .insert(taskTemplates)
      .values({
        title,
        description,
        link,
        rewardAmount: rewardAmount || 10,
        rewardType: rewardType || 'XNRT'
      })
      .returning();

    res.json({
      success: true,
      message: 'Task template created successfully',
      data: task[0]
    });
  } catch (error) {
    console.error('Error creating task template:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create task template'
    });
  }
}

// Admin: Bulk approve multiple task submissions
export async function bulkApproveTaskSubmissions(req: AuthenticatedRequest, res: Response) {
  try {
    const { submissionIds, adminNote } = req.body;
    const adminId = req.user?.userId || req.user?.id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        error: 'Admin not authenticated'
      });
    }

    if (!submissionIds || !Array.isArray(submissionIds) || submissionIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'submissionIds must be a non-empty array'
      });
    }

    // Validate submission IDs are numbers
    const validIds = submissionIds.filter(id => Number.isInteger(id) && id > 0);
    if (validIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid submission IDs provided'
      });
    }

    // Get all pending submissions
    const submissions = await db
      .select({
        id: taskSubmissions.id,
        taskId: taskSubmissions.taskId,
        userId: taskSubmissions.userId,
        status: taskSubmissions.status,
        rewardAmount: taskTemplates.rewardAmount,
        rewardType: taskTemplates.rewardType,
        loyaltyPoints: taskTemplates.loyaltyPoints
      })
      .from(taskSubmissions)
      .innerJoin(taskTemplates, eq(taskSubmissions.taskId, taskTemplates.id))
      .where(and(
        inArray(taskSubmissions.id, validIds),
        eq(taskSubmissions.status, 'pending')
      ));

    if (submissions.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No pending submissions found for the provided IDs'
      });
    }

    const results = [];
    const processedIds = [];

    // Process each submission
    for (const submission of submissions) {
      try {
        // Update submission status
        await db
          .update(taskSubmissions)
          .set({
            status: 'approved',
            adminNote: adminNote || 'Bulk approved',
            processedAt: new Date(),
            processedBy: adminId
          })
          .where(eq(taskSubmissions.id, submission.id));

        // Distribute XNRT rewards
        if (submission.rewardType === 'XNRT') {
          const existingWallet = await db
            .select()
            .from(xnrtWallets)
            .where(eq(xnrtWallets.userId, submission.userId))
            .limit(1);

          if (existingWallet.length === 0) {
            await db
              .insert(xnrtWallets)
              .values({
                userId: submission.userId,
                balance: submission.rewardAmount
              });
          } else {
            await db
              .update(xnrtWallets)
              .set({
                balance: (existingWallet[0]?.balance || 0) + submission.rewardAmount
              })
              .where(eq(xnrtWallets.userId, submission.userId));
          }
        }

        // Update user stats with loyalty points
        const loyaltyPointsToAdd = submission.loyaltyPoints || 5;
        const existingStats = await db
          .select()
          .from(userStats)
          .where(eq(userStats.userId, submission.userId))
          .limit(1);

        if (existingStats.length === 0) {
          await db
            .insert(userStats)
            .values({
              userId: submission.userId,
              loyaltyPoints: loyaltyPointsToAdd,
              totalTasksCompleted: 1,
              lastActivityDate: new Date(),
              updatedAt: new Date()
            });
        } else {
          await db
            .update(userStats)
            .set({
              loyaltyPoints: (existingStats[0].loyaltyPoints || 0) + loyaltyPointsToAdd,
              totalTasksCompleted: (existingStats[0].totalTasksCompleted || 0) + 1,
              lastActivityDate: new Date(),
              updatedAt: new Date()
            })
            .where(eq(userStats.userId, submission.userId));
        }

        processedIds.push(submission.id);
        results.push({
          submissionId: submission.id,
          userId: submission.userId,
          status: 'approved',
          rewardAmount: submission.rewardAmount,
          rewardType: submission.rewardType,
          loyaltyPoints: loyaltyPointsToAdd
        });

      } catch (error) {
        console.error(`Error processing submission ${submission.id}:`, error);
        results.push({
          submissionId: submission.id,
          status: 'error',
          error: 'Failed to process submission'
        });
      }
    }

    res.json({
      success: true,
      message: `Bulk approved ${processedIds.length} submissions`,
      data: {
        processedCount: processedIds.length,
        totalRequested: validIds.length,
        processedIds,
        results
      }
    });

  } catch (error) {
    console.error('Error bulk approving task submissions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to bulk approve task submissions'
    });
  }
}