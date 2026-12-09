import 'dotenv/config'
import readline from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import connectDB from '../config/db.js'
import Student from '../models/Student.js'
import User from '../models/User.js'

async function ask(question) {
  const prompt = readline.createInterface({ input: stdin, output: stdout })
  try {
    return (await prompt.question(question)).trim()
  } finally {
    prompt.close()
  }
}

function askHidden(question) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    throw new Error('Run this command in an interactive terminal so the password can be entered without echo.')
  }

  return new Promise((resolve, reject) => {
    let value = ''
    const finish = () => {
      stdin.setRawMode(false)
      stdin.pause()
      stdin.removeListener('data', onData)
      stdout.write('\n')
    }
    const onData = (chunk) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') {
          finish()
          reject(new Error('Account provisioning was canceled.'))
          return
        }
        if (character === '\r' || character === '\n') {
          finish()
          resolve(value)
          return
        }
        if (character === '\u007f' || character === '\b') {
          value = value.slice(0, -1)
        } else if (character >= ' ') {
          value += character
        }
      }
    }

    stdout.write(question)
    stdin.setRawMode(true)
    stdin.resume()
    stdin.on('data', onData)
  })
}

async function provisionUser() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set a strong JWT_SECRET of at least 32 characters in server/.env before provisioning accounts.')
  }

  await connectDB()

  try {
    const email = (await ask('Institution email: ')).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid institution email.')

    const role = await ask('Role (Student, Faculty, Admin): ')
    if (!['Student', 'Faculty', 'Admin'].includes(role)) throw new Error('Role must be Student, Faculty, or Admin.')
    if (await User.exists({ email })) throw new Error('An account with that email already exists.')

    let name
    let student = null
    let newStudentProfile = null
    if (role === 'Student') {
      const usn = (await ask('Student USN: ')).toUpperCase()
      student = await Student.findOne({ usn }).select('fullName email')
      if (!student) {
        console.log('No profile exists for this USN; enter the student details to create one.')
        const fullName = await ask('Student full name: ')
        const department = await ask('Department (leave blank for the default): ')
        const semester = Number(await ask('Semester (1-8): '))
        const section = await ask('Section: ')
        if (!fullName || !Number.isInteger(semester) || semester < 1 || semester > 8) {
          throw new Error('Enter a student name and a semester from 1 to 8.')
        }
        newStudentProfile = {
          fullName,
          email,
          usn,
          department: department || undefined,
          semester,
          section: section || undefined
        }
        name = fullName
      } else {
        if (student.email.toLowerCase() !== email) throw new Error('The email must match the email on the student profile.')
        name = student.fullName
      }
    } else {
      name = await ask('Display name: ')
      if (!name) throw new Error('Display name is required.')
    }

    const password = await askHidden('New password (minimum 12 characters): ')
    if (password.length < 12) throw new Error('Password must be at least 12 characters.')
    const confirmation = await askHidden('Confirm password: ')
    if (password !== confirmation) throw new Error('The passwords do not match.')

    const passwordHash = await bcrypt.hash(password, 12)
    if (newStudentProfile) student = await Student.create(newStudentProfile)
    await User.create({ name, email, passwordHash, role, student: student?._id ?? null })
    console.log(`${role} account provisioned.`)
  } finally {
    await mongoose.disconnect()
  }
}

provisionUser().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
