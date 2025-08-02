const { MongoClient } = require('mongodb');
require('dotenv').config({ path: __dirname + '/.env' });

// MongoDB connection configuration
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DATABASE_NAME = process.env.DATABASE_NAME || 'rydbie';
const COLLECTION_NAME = 'students';

let client = null;
let db = null;

/**
 * Connect to MongoDB database
 * @returns {Promise<Object>} Database instance
 */
async function connectToDatabase() {
    try {
        if (client && db) {
            console.log('✅ Already connected to MongoDB');
            return db;
        }

        console.log('🔌 Connecting to MongoDB...');
        client = new MongoClient(MONGODB_URI, {
            serverApi: {
                version: '1',
                strict: true,
                deprecationErrors: true,
            }
        });
        await client.connect();
        
        db = client.db(DATABASE_NAME);
        console.log('✅ Successfully connected to MongoDB');
        
        return db;
    } catch (error) {
        console.error('❌ Failed to connect to MongoDB:', error.message);
        throw error;
    }
}

/**
 * Get the students collection
 * @returns {Promise<Collection>} Students collection
 */
async function getStudentsCollection() {
    const database = await connectToDatabase();
    return database.collection(COLLECTION_NAME);
}

/**
 * Close the database connection
 */
async function closeConnection() {
    if (client) {
        await client.close();
        client = null;
        db = null;
        console.log('🔌 MongoDB connection closed');
    }
}

/**
 * Find all inactive students (status = "inactive" and contacted = false)
 * @returns {Promise<Array>} Array of inactive students
 */
async function findInactiveStudents() {
    try {
        const collection = await getStudentsCollection();
        const inactiveStudents = await collection.find({
            status: "inactive",
            contacted: false
        }).toArray();
        
        console.log(`📊 Found ${inactiveStudents.length} inactive students`);
        return inactiveStudents;
    } catch (error) {
        console.error('❌ Error finding inactive students:', error.message);
        throw error;
    }
}

/**
 * Update a student's contacted status to true
 * @param {string} studentId - The student's ID
 * @returns {Promise<Object>} Update result
 */
async function markStudentAsContacted(studentId) {
    try {
        const collection = await getStudentsCollection();
        const result = await collection.updateOne(
            { _id: studentId },
            { $set: { contacted: true } }
        );
        
        console.log(`✅ Marked student ${studentId} as contacted`);
        return result;
    } catch (error) {
        console.error('❌ Error marking student as contacted:', error.message);
        throw error;
    }
}

module.exports = {
    connectToDatabase,
    getStudentsCollection,
    closeConnection,
    findInactiveStudents,
    markStudentAsContacted
}; 