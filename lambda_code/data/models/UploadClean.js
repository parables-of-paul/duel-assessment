const mongoose = require('mongoose');

const Task = new mongoose.Schema({
    task_id: {type: String},
    platform: {type: String},
    post_url: {type: String},
    likes: {type: Number},
    comments: {type: Number},
    shares: {type: Number},
    reach: {type: Number}
})

const AdvocacyProgram = new mongoose.Schema({
    program_id: {type: String},
    brand: {type: String},
    tasks_completed: [Task],
    total_sales_attributed: {type: Number}
})

const UploadCleanSchema = new mongoose.Schema({
    user_id: {type: String, required: true},
    name: { type: String, required: true},
    email: { type: String, required: true},
    instagram_handle: { type: String, required: true},
    tiktok_handle: { type: String, required: true},
    joined_at: { type: String, required: true},
    advocacy_programs: [AdvocacyProgram]
})

module.exports = mongoose.model('uploadCleanModel', UploadCleanSchema);