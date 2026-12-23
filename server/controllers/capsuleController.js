import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import Capsule from '../models/Capsule.js'
import CapsuleItem from '../models/CapsuleItem.js'
import { encrypt, decrypt } from '../utils/encryption.js'

// a capsule is open if it was unlocked before, or if its date has passed
const isOpen = (capsule) => {
  if (capsule.isUnlocked) return true
  if (capsule.unlockAt && capsule.unlockAt <= new Date()) return true
  return false
}

// only send these fields to the frontend, never the secret code
const getCapsuleData = (capsule) => {
  return {
    id: capsule._id,
    title: capsule.title,
    unlockType: capsule.unlockType,
    goal: capsule.goal,
    expectedMonths: capsule.expectedMonths,
    unlockAt: capsule.unlockAt,
    createdAt: capsule.createdAt,
    isOpen: isOpen(capsule),
  }
}

// finds a capsule only if it belongs to the logged in user
const findMyCapsule = async (req) => {
  if (!mongoose.isValidObjectId(req.params.id)) return null
  return Capsule.findOne({ _id: req.params.id, owner: req.user._id })
}

// expected time + 50% extra, for example 4 years becomes 6 years
const getGoalUnlockDate = (months) => {
  const today = new Date()
  const expectedDate = new Date()
  expectedDate.setMonth(expectedDate.getMonth() + months)

  const expectedTime = expectedDate - today // in milliseconds
  return new Date(today.getTime() + expectedTime * 1.5)
}

// POST /api/capsules
export const createCapsule = async (req, res) => {
  const { title, letter, unlockType, goal, expectedMonths, openDate, secretCode } = req.body

  if (!req.user.emailVerified) {
    return res.status(403).json({ message: 'Please verify your email first' })
  }
  if (!title || !letter) {
    return res.status(400).json({ message: 'Please add a title and a letter' })
  }

  const newCapsule = { owner: req.user._id, title, unlockType }

  if (unlockType === 'goal') {
    const months = Number(expectedMonths)

    if (!goal) {
      return res.status(400).json({ message: 'Please write your goal' })
    }
    if (!(months >= 1 && months <= 600)) {
      return res.status(400).json({ message: 'Expected time must be between 1 and 600 months' })
    }

    newCapsule.goal = goal
    newCapsule.expectedMonths = months
    newCapsule.unlockAt = getGoalUnlockDate(months)
  } else if (unlockType === 'time') {
    const date = new Date(openDate)

    if (!(date > new Date())) {
      return res.status(400).json({ message: 'Please choose a date in the future' })
    }

    newCapsule.unlockAt = date
  } else if (unlockType === 'code') {
    if (!secretCode || secretCode.length < 6) {
      return res.status(400).json({ message: 'Secret code must be at least 6 characters' })
    }

    newCapsule.secretCode = await bcrypt.hash(secretCode, 10)
  } else {
    return res.status(400).json({ message: 'Please choose how the capsule will open' })
  }

  const encryptedLetter = encrypt(letter)
  const capsule = await Capsule.create(newCapsule)
  await CapsuleItem.create({ capsule: capsule._id, text: encryptedLetter })

  res.status(201).json({ capsule: getCapsuleData(capsule) })
}

// GET /api/capsules
export const getMyCapsules = async (req, res) => {
  const capsules = await Capsule.find({ owner: req.user._id }).sort({ createdAt: -1 })
  res.json({ capsules: capsules.map(getCapsuleData) })
}

// GET /api/capsules/:id
export const getCapsule = async (req, res) => {
  const capsule = await findMyCapsule(req)
  if (!capsule) {
    return res.status(404).json({ message: 'Capsule not found' })
  }

  // if the capsule is locked, only tell how many letters are inside
  if (!isOpen(capsule)) {
    const letterCount = await CapsuleItem.countDocuments({ capsule: capsule._id })
    return res.json({ capsule: getCapsuleData(capsule), letterCount })
  }

  const items = await CapsuleItem.find({ capsule: capsule._id }).sort({ createdAt: 1 })
  const letters = items.map((item) => {
    return { id: item._id, text: decrypt(item.text), createdAt: item.createdAt }
  })

  res.json({ capsule: getCapsuleData(capsule), letterCount: letters.length, letters })
}

// POST /api/capsules/:id/letters
export const addLetter = async (req, res) => {
  const { letter } = req.body

  if (!letter) {
    return res.status(400).json({ message: 'Please write a letter' })
  }

  const capsule = await findMyCapsule(req)
  if (!capsule) {
    return res.status(404).json({ message: 'Capsule not found' })
  }
  if (isOpen(capsule)) {
    return res.status(400).json({ message: 'This capsule is already open' })
  }

  await CapsuleItem.create({ capsule: capsule._id, text: encrypt(letter) })
  res.status(201).json({ message: 'Letter added' })
}
