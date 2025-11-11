const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const emailValidator = require('email-validator');
const cleanSchema = require('../data/cleanSchema.js');

class JSONService {
    syntaxValidateJSON(json){
        console.log('validateJSON fired...');
        try {
            let data = JSON.parse(json);
            let isValid;
            if(typeof data === 'object'){
                isValid = true;
                return {isValid: isValid, data: data}
            } else {
                isValid = false;
                return {isValid: isValid, data: data}
            }
        }
        catch(error) {
            console.log('Syntax Parser failed');
            console.error(error);
            isValid = false;
            return {isValid: isValid, data: null}
        }
    }

    async schemaValidateJSON(json){
        console.log('validating data against schema');
        const ajv = new Ajv({allErrors: true, coerceTypes: true});
        addFormats(ajv);
        const validator = await ajv.compile(cleanSchema);
        const isValid = await validator(json);
        if(!isValid){
            console.error(`validation errors:`)
            console.log(validator.errors);
            validator.errors.forEach(async (error) => {
                let errorAccessKeyPath = error?.instancePath.split('/');
                json = await this.nullifyNestedValues(json, errorAccessKeyPath);
            })
        }
        return json
    }

    async nullifyNestedValues(json, pathArray) {
        console.log('Nullifying path:', pathArray);
        
        // Remove empty first element if path starts with '/'
        if (pathArray[0] === '') pathArray.shift();
        
        // Base case - no more path to traverse
        if (pathArray.length === 0) return json;
        
        let current = json;
        const lastKey = pathArray[pathArray.length - 1];
        
        // Traverse the path except for the last key
        for (let i = 0; i < pathArray.length - 1; i++) {
            const key = pathArray[i];
            if (current[key] === undefined) {
                console.log(`Path ${key} not found in object`);
                return json;
            }
            current = current[key];
        }
        
        // Nullify the value at the final path
        if (current[lastKey] !== undefined) {
            console.log(`Nullifying value at ${lastKey}`);
            current[lastKey] = null;
        }
        
        return json;
    }

    emailValidator(data){
        console.log('email validator fired');
        let emailValidationResult = emailValidator.validate(data.email);
        if(!emailValidationResult){
            data.email = null;
        }
        return data
    }

    tikTokHandleValidator(data){
        console.log('tiktok validator fired');
        let handle = data.tiktok_handle;
        if(typeof handle !== 'string'){
            data.tiktok_handle = null;
            return data
        }
        if(handle[0] === '@'){
            handle = handle.split('@')[1]
        } else {
            data.tiktok_handle = null
        }
        // Explanation:
        // RegEx to parse handle against accepted TikTok Handle Params
        // ^(?!\d+$)         -> fail if the whole string is only digits
        // [A-Za-z0-9_.]*    -> allow letters, digits, underscores and periods (anywhere)
        // [A-Za-z0-9_]$     -> ensure last char is alnum or underscore (not a period)
        const re = /^(?!\d+$)[A-Za-z0-9_.]*[A-Za-z0-9_]$/;
        let valid =  re.test(handle);
        if(!valid){
            data.tiktok_handle = null;
        }
        return data;
    }

    instagramHandleValidator(data){
        console.log('ig handler validator fired');
        let handle = data.instagram_handle;
        if(typeof handle !== 'string'){
            data.instagram_handle = null;
            return data
        }
        if(handle[0] === '@'){
            // strip leading @ if present
            handle = handle.slice(1);
        } else {
            data.instagram_handle = null
        }
        const re = /^(?!\d+$)[A-Za-z0-9_](?:[A-Za-z0-9_.]*[A-Za-z0-9_])?$/;
        const valid = re.test(handle);
        if(!valid){
            data.instagram_handle = null;
        }
        return data;
    }

    validateUuidStrings(data, property){
        console.log('uuid string validator fired');
        let uuidString = data[property];
        console.log('uuidString');
        console.log(uuidString);
        if(typeof uuidString !== 'string') return false
        if(uuidString === "") return false
        if(uuidString === null) return false
        if(uuidString === "null") return false
        const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
        return UUID_REGEX.test(uuidString);
    }

    assessQualityOfData(data) {
        console.log('Assessing completeness of data...');
        if(data?.user_id === null) return false
        console.log('useId passes');
        let allProgramIds;
        let allTaskIds;
        data.advocacy_programs.forEach((program) => {
            if(program.program_id === null){
                allProgramIds = false;
            } else if(allProgramIds !== false && program.program_id !== null) {
                allProgramIds = true;
            }
            program.tasks_completed.forEach((task) => {
                if(task.task_id === null){
                    allTaskIds = false;
                } else if(allTaskIds !== false && task.task_id !== null){
                    allTaskIds = true
                }
            })
        })
        console.log(`allProgramIdsPresent: ${allProgramIds}, allTaskIdsPresent: ${allTaskIds}`);
        if(!allProgramIds || !allTaskIds) return false
        return true;
    }

}

module.exports = JSONService