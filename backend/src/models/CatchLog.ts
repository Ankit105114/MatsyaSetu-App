import mongoose, { Document, Schema } from 'mongoose';

export interface ICatchLog extends Document {
  user_id: string;
  date: Date;
  location: {
    coordinates: [number, number]; // [longitude, latitude]
    name?: string;
    state: string;
    distance_from_shore: number;
  };
  trip_details: {
    departure_time: Date;
    return_time: Date;
    fuel_consumed: number;
    crew_members: number;
  };
  catches: Array<{
    species_id: string;
    quantity: number;
    total_weight: number;
    average_size: number;
    condition: 'fresh' | 'damaged' | 'premium';
    market_price: number;
    estimated_value: number;
  }>;
  weather_conditions: {
    wind_speed: number;
    wave_height: number;
    temperature: number;
    visibility: string;
  };
  total_value: number;
  notes?: string;
  photos: string[];
  shared_to_community: boolean;
  created_at: Date;
}

const CatchLogSchema = new Schema<ICatchLog>({
  user_id: {
    type: String,
    required: true,
    ref: 'User'
  },
  date: {
    type: Date,
    required: true
  },
  location: {
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: function(coords: number[]) {
          return coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 && // longitude
                 coords[1] >= -90 && coords[1] <= 90; // latitude
        },
        message: 'Invalid coordinates format'
      }
    },
    name: {
      type: String,
      trim: true
    },
    state: {
      type: String,
      required: true
    },
    distance_from_shore: {
      type: Number,
      required: true,
      min: 0
    }
  },
  trip_details: {
    departure_time: {
      type: Date,
      required: true
    },
    return_time: {
      type: Date,
      required: true,
      validate: {
        validator: function(returnTime: Date) {
          return returnTime > this.trip_details.departure_time;
        },
        message: 'Return time must be after departure time'
      }
    },
    fuel_consumed: {
      type: Number,
      required: true,
      min: 0
    },
    crew_members: {
      type: Number,
      required: true,
      min: 1
    }
  },
  catches: [{
    species_id: {
      type: String,
      required: true,
      ref: 'FishSpecies'
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    total_weight: {
      type: Number,
      required: true,
      min: 0
    },
    average_size: {
      type: Number,
      required: true,
      min: 0
    },
    condition: {
      type: String,
      enum: ['fresh', 'damaged', 'premium'],
      required: true
    },
    market_price: {
      type: Number,
      required: true,
      min: 0
    },
    estimated_value: {
      type: Number,
      required: true,
      min: 0
    }
  }],
  weather_conditions: {
    wind_speed: {
      type: Number,
      required: true,
      min: 0
    },
    wave_height: {
      type: Number,
      required: true,
      min: 0
    },
    temperature: {
      type: Number,
      required: true
    },
    visibility: {
      type: String,
      required: true,
      enum: ['Excellent', 'Good', 'Fair', 'Poor', 'Unknown']
    }
  },
  total_value: {
    type: Number,
    required: true,
    min: 0
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  photos: [{
    type: String,
    validate: {
      validator: function(url: string) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(url);
      },
      message: 'Invalid photo URL format'
    }
  }],
  shared_to_community: {
    type: Boolean,
    default: false
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Geospatial index for location queries
CatchLogSchema.index({ 'location.coordinates': '2dsphere' });

// Index for user and date queries
CatchLogSchema.index({ user_id: 1, date: -1 });

// Index for state queries
CatchLogSchema.index({ 'location.state': 1 });

// Index for shared to community
CatchLogSchema.index({ shared_to_community: 1 });

// Compound index for analytics
CatchLogSchema.index({ 
  user_id: 1, 
  date: -1, 
  'location.state': 1 
});

export default mongoose.model<ICatchLog>('CatchLog', CatchLogSchema);
