const mongoose = require('mongoose');
const { TASK_PRIORITIES } = require('../constants/taskPriorities');

const taskSchema = new mongoose.Schema(
  {
    weddingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Wedding',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: { type: String, maxlength: 1000 },
    dueDate: { type: Date, required: true },
    reminderDate: { type: Date },
    priority: {
      type: String,
      enum: Object.values(TASK_PRIORITIES),
      default: TASK_PRIORITIES.MEDIUM,
    },
    category: {
      type: String,
      enum: ['vendor', 'budget', 'guest', 'legal', 'personal', 'decor', 'catering', 'other'],
      default: 'other',
    },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'done', 'cancelled'],
      default: 'todo',
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedToVendor: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
    isRecurring: { type: Boolean, default: false },
    recurringInterval: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', null],
      default: null,
    },
    dependsOn: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    attachments: [
      {
        url: String,
        publicId: String,
        filename: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    completedAt: { type: Date },
    completedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String, maxlength: 500 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

taskSchema.index({ weddingId: 1, status: 1 });
taskSchema.index({ weddingId: 1, dueDate: 1 });
taskSchema.index({ dueDate: 1, status: 1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
