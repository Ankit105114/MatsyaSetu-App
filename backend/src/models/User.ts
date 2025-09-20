import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  phone: string;
  firebaseUid: string; // Firebase UID
  name: string;
  email?: string;
  profileImage?: string;
  vesselName?: string;
  licenseNumber?: string;
  licenseExpiry?: Date;
  experience: number; // years
  location: {
    state: string;
    district: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
  };
  preferences: {
    language: string;
    notifications: boolean;
    locationTracking: boolean;
    emergencyContacts: string[];
    privacy_settings: {
      profile_visibility: 'public' | 'private';
    };
  };
  subscription: {
    type: 'free' | 'premium' | 'enterprise';
    expiryDate?: Date;
    features: string[];
  };
  statistics: {
    totalCatches: number;
    totalEarnings: number;
    fishingDays: number;
    averageCatchPerDay: number;
    favoriteSpecies: string[];
  };
  emergencyContacts: Array<{
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }>;
  profile: {
    location: {
      latitude: number;
      longitude: number;
      address?: string;
      city?: string;
      state?: string;
    };
  };
  last_active: Date;
  created_at: Date;
  isActive: boolean;
  lastLogin: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>({
  phone: {
    type: String,
    required: true,
    unique: true,
    match: /^[6-9]\d{9}$/ // Indian phone number format
  },
  firebaseUid: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  profileImage: {
    type: String,
    default: null
  },
  vesselName: {
    type: String,
    trim: true
  },
  licenseNumber: {
    type: String,
    trim: true,
    uppercase: true
  },
  licenseExpiry: {
    type: Date
  },
  experience: {
    type: Number,
    default: 0,
    min: 0
  },
  location: {
    state: {
      type: String,
      required: true,
      trim: true
    },
    district: {
      type: String,
      required: true,
      trim: true
    },
    coordinates: {
      latitude: {
        type: Number,
        required: true,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        required: true,
        min: -180,
        max: 180
      }
    }
  },
  preferences: {
    language: {
      type: String,
      default: 'en',
      enum: ['en', 'hi', 'ta', 'te', 'ml', 'kn']
    },
    notifications: {
      type: Boolean,
      default: true
    },
    locationTracking: {
      type: Boolean,
      default: true
    },
    emergencyContacts: [{
      type: String
    }],
    privacy_settings: {
      profile_visibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'public'
      }
    }
  },
  subscription: {
    type: {
      type: String,
      enum: ['free', 'premium', 'enterprise'],
      default: 'free'
    },
    expiryDate: {
      type: Date
    },
    features: [{
      type: String
    }]
  },
  statistics: {
    totalCatches: {
      type: Number,
      default: 0
    },
    totalEarnings: {
      type: Number,
      default: 0
    },
    fishingDays: {
      type: Number,
      default: 0
    },
    averageCatchPerDay: {
      type: Number,
      default: 0
    },
    favoriteSpecies: [{
      type: String
    }]
  },
  emergencyContacts: [{
    name: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    relationship: {
      type: String,
      required: true
    },
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  profile: {
    location: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      address: { type: String },
      city: { type: String },
      state: { type: String }
    }
  },
  last_active: {
    type: Date,
    default: Date.now
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
UserSchema.index({ phone: 1 });
UserSchema.index({ firebaseUid: 1 });
UserSchema.index({ 'location.coordinates': '2dsphere' });
UserSchema.index({ 'location.state': 1 });
UserSchema.index({ createdAt: -1 });

// Virtual for license validity
UserSchema.virtual('isLicenseValid').get(function() {
  if (!this.licenseExpiry) return false;
  return this.licenseExpiry > new Date();
});

// Virtual for subscription validity
UserSchema.virtual('isSubscriptionValid').get(function() {
  if (this.subscription.type === 'free') return true;
  if (!this.subscription.expiryDate) return false;
  return this.subscription.expiryDate > new Date();
});

// Pre-save middleware
UserSchema.pre('save', function(next) {
  // Update statistics
  if (this.statistics.fishingDays > 0) {
    this.statistics.averageCatchPerDay = this.statistics.totalCatches / this.statistics.fishingDays;
  }
  
  // Ensure only one primary emergency contact
  const primaryContacts = this.emergencyContacts.filter(contact => contact.isPrimary);
  if (primaryContacts.length > 1) {
    primaryContacts.forEach((contact, index) => {
      if (index > 0) contact.isPrimary = false;
    });
  }
  
  next();
});

// Static methods
UserSchema.statics.findByLocation = function(coordinates: { latitude: number; longitude: number }, radiusKm: number = 50) {
  return this.find({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [coordinates.longitude, coordinates.latitude]
        },
        $maxDistance: radiusKm * 1000 // Convert km to meters
      }
    },
    isActive: true
  });
};

UserSchema.statics.findByState = function(state: string) {
  return this.find({
    'location.state': new RegExp(state, 'i'),
    isActive: true
  });
};

// Instance methods
UserSchema.methods.updateLocation = function(latitude: number, longitude: number, state?: string, district?: string) {
  this.location.coordinates.latitude = latitude;
  this.location.coordinates.longitude = longitude;
  if (state) this.location.state = state;
  if (district) this.location.district = district;
  return this.save();
};

UserSchema.methods.addEmergencyContact = function(contact: { name: string; phone: string; relationship: string; isPrimary?: boolean }) {
  // If this is set as primary, remove primary from others
  if (contact.isPrimary) {
    this.emergencyContacts.forEach(existingContact => {
      existingContact.isPrimary = false;
    });
  }
  
  this.emergencyContacts.push(contact);
  return this.save();
};

UserSchema.methods.updateStatistics = function(catchData: { species: string; weight: number; value: number }) {
  this.statistics.totalCatches += 1;
  this.statistics.totalEarnings += catchData.value;
  
  // Update favorite species
  const speciesIndex = this.statistics.favoriteSpecies.indexOf(catchData.species);
  if (speciesIndex === -1) {
    this.statistics.favoriteSpecies.push(catchData.species);
  }
  
  return this.save();
};

export default mongoose.model<IUser>('User', UserSchema);