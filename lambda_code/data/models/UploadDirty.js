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

const UploadDirtySchema = new mongoose.Schema({
    user_id: {type: String, required: true},
    name: { type: String},
    email: { type: String},
    instagram_handle: { type: String},
    tiktok_handle: { type: String},
    joined_at: { type: String},
    advocacy_programs: [AdvocacyProgram]
})

module.exports = mongoose.model('uploadDirtyModel', UploadDirtySchema);