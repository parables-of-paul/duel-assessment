const tasks_completed_schema = {
    type: "object",
    properties: {
        task_id: { type: "string" },
        platform: { type: "string" },
        post_url: { type: "string" },
        likes: { type: "integer" },
        comments: { type: "integer" },
        shares: { type: "integer" },
        reach: { type: "integer" }
    }
}

const advocacy_programs_schema = {
    type: "object",
    properties: {
        program_id: { type: "string" },
        brand: { type: "string" },
        tasks_completed: { type: "array", items: tasks_completed_schema },
        total_sales_attributed: { type: "number" }
    }
}

const cleanSchema = {
    type: "object",
    properties: {
        user_id: { type: "string" },
        name: { type: "string" },
        email: { type: "string" },
        instagram_handle: { type: "string" },
        tiktok_handle: { type: "string" },
        joined_at: { type: "string", format: "date-time" },
        advocacy_programs: { type: "array", items: advocacy_programs_schema }
    }
}

module.exports = cleanSchema