import { Schema, model } from "mongoose";
import { boolean, minLength } from "zod";
import { lowercase, required } from "zod/mini";


const userSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minLength: 6
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    isEmailVerified: {
        type: boolean,
        default: false
    },
    twoFactorEnabled: {
        type: boolean,
        default: false
    },
    twoFactorSecret: {
        type: String,
        default: false
    },
    tokenVersion: {
        type: Number,
        default: 0
    },
    resetPasswordToken: {
        type: String,
        default: undefined
    },
    resetPasswordExpires: {
        type: Date,
        default: undefined
    }

}, {
    timestamps: true
});

export const User =  model('User', userSchema);