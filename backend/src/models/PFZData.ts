import mongoose, { Document, Schema } from 'mongoose';

export interface IPFZData extends Document {
  date: Date;
  region: string;
  state: string;
  zones: Array<{
    zone_id: string;
    coordinates: [number, number][]; // Polygon coordinates
    fish_species: string[];
    probability: 'high' | 'medium' | 'low';
    sea_surface_temperature: number;
    chlorophyll_concentration: number;
    depth_range: {
      min: number;
      max: number;
    };
  }>;
  source: 'INCOIS' | 'NOAA' | 'MODIS';
  validity: {
    start_date: Date;
    end_date: Date;
  };
  created_at: Date;
}

const PFZDataSchema = new Schema<IPFZData>({
  date: {
    type: Date,
    required: true
  },
  region: {
    type: String,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  zones: [{
    zone_id: {
      type: String,
      required: true
    },
    coordinates: [{
      type: [Number],
      required: true,
      validate: {
        validator: function(coords: number[]) {
          return coords.length === 2 && 
                 coords[0] >= -180 && coords[0] <= 180 && // longitude
                 coords[1] >= -90 && coords[1] <= 90; // latitude
        },
        message: 'Invalid coordinate format'
      }
    }],
    fish_species: [{
      type: String,
      trim: true
    }],
    probability: {
      type: String,
      enum: ['high', 'medium', 'low'],
      required: true
    },
    sea_surface_temperature: {
      type: Number,
      required: true,
      min: -2,
      max: 40
    },
    chlorophyll_concentration: {
      type: Number,
      required: true,
      min: 0
    },
    depth_range: {
      min: {
        type: Number,
        required: true,
        min: 0
      },
      max: {
        type: Number,
        required: true,
        min: 0,
        validate: {
          validator: function(this: any, max: number) {
            return max >= this.depth_range.min;
          },
          message: 'Max depth must be greater than or equal to min depth'
        }
      }
    }
  }],
  source: {
    type: String,
    enum: ['INCOIS', 'NOAA', 'MODIS'],
    required: true,
    index: true
  },
  validity: {
    start_date: {
      type: Date,
      required: true
    },
    end_date: {
      type: Date,
      required: true,
      validate: {
        validator: function(endDate: Date) {
          return endDate > this.validity.start_date;
        },
        message: 'End date must be after start date'
      }
    }
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Geospatial index for zone coordinates
PFZDataSchema.index({ 'zones.coordinates': '2dsphere' });

// Index for state and date queries
PFZDataSchema.index({ state: 1, date: -1 });

// Index for source and validity
PFZDataSchema.index({ source: 1, 'validity.start_date': 1, 'validity.end_date': 1 });

// Index for region
PFZDataSchema.index({ region: 1 });

// Compound index for active PFZ queries
PFZDataSchema.index({ 
  state: 1, 
  'validity.start_date': 1, 
  'validity.end_date': 1 
});

export default mongoose.model<IPFZData>('PFZData', PFZDataSchema);
