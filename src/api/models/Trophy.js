const mongoose = require('mongoose')

const Schema = mongoose.Schema

const trophySchema = new Schema(
  {
    icon: { type: String, trim: true, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    conditionType: {
      type: String,
      enum: ['count', 'rarity', 'category', 'allCategories', 'allSpecies', 'allTrophies'],
      required: true
    },
    conditionValue: { type: String, trim: true }
  },
  {
    timestamps: true,
    collection: 'trophies'
  }
)

const Trophy = mongoose.model('trophies', trophySchema, 'trophies')

module.exports = Trophy
