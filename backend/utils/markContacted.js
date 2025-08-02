const { markStudentAsContacted } = require('../db');

/**
 * Mark a student as contacted in the database
 * @param {string} studentId - The student's ID
 * @returns {Promise<Object>} Update result
 */
async function markStudentAsContactedUtil(studentId) {
    try {
        console.log(`📝 Marking student ${studentId} as contacted...`);
        
        const result = await markStudentAsContacted(studentId);
        
        if (result.modifiedCount > 0) {
            console.log(`✅ Successfully marked student ${studentId} as contacted`);
        } else {
            console.warn(`⚠️  No changes made for student ${studentId}`);
        }
        
        return result;
    } catch (error) {
        console.error(`❌ Error marking student ${studentId} as contacted:`, error.message);
        throw error;
    }
}

/**
 * Mark multiple students as contacted
 * @param {Array<string>} studentIds - Array of student IDs
 * @returns {Promise<Array>} Array of update results
 */
async function markMultipleStudentsAsContacted(studentIds) {
    try {
        console.log(`📝 Marking ${studentIds.length} students as contacted...`);
        
        const results = await Promise.allSettled(
            studentIds.map(id => markStudentAsContactedUtil(id))
        );
        
        const successful = results.filter(result => result.status === 'fulfilled').length;
        const failed = results.filter(result => result.status === 'rejected').length;
        
        console.log(`✅ Successfully marked ${successful} students as contacted`);
        if (failed > 0) {
            console.warn(`⚠️  Failed to mark ${failed} students as contacted`);
        }
        
        return results;
    } catch (error) {
        console.error('❌ Error marking multiple students as contacted:', error.message);
        throw error;
    }
}

module.exports = {
    markStudentAsContacted: markStudentAsContactedUtil,
    markMultipleStudentsAsContacted
}; 