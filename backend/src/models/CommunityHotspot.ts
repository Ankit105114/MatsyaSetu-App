import mongoose, { Document, Schema } from 'mongoose';

export interface ICommunityHotspot extends Document {
  location: {
    coordinates: [number, number]; // [longitude, latitude]
    radius: number;
    name: string;
    state: string;
    district: string;
  };
  reported_by: string;
  reports: Array<{
    user_id: string;
    date: Date;
    catch_quality: 'excellent' | 'good' | 'average' | 'poor';
    species_found: string[];
    notes: string;
    verification_score: number;
  }>;
  community_rating: number;
  total_reports: number;
  last_verified: Date;
  status: 'active' | 'disputed' | 'removed';
  ai_confidence_score: number;
  votes: Array<{
    user_id: string;
    vote_type: 'up' | 'down';
    created_at: Date;
  }>;
  vote_score: number;
  created_at: Date;
}

const CommunityHotspotSchema = new Schema<ICommunityHotspot>({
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
    radius: {
      type: Number,
      required: true,
      min: 50,
      max: 1000,
      default: 200
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    state: {
      type: String,
      required: true
    },
    district: {
      type: String,
      required: true
    }
  },
  reported_by: {
    type: String,
    required: true,
    ref: 'User'
  },
  reports: [{
    user_id: {
      type: String,
      required: true,
      ref: 'User'
    },
    date: {
      type: Date,
      required: true,
      default: Date.now
    },
    catch_quality: {
      type: String,
      enum: ['excellent', 'good', 'average', 'poor'],
      required: true
    },
    species_found: [{
      type: String,
      trim: true
    }],
    notes: {
      type: String,
      trim: true,
      maxlength: 500
    },
    verification_score: {
      type: Number,
      required: true,
      min: 0,
      max: 1,
      default: 0.5
    }
  }],
  community_rating: {
    type: Number,
    required: true,
    min: 0,
    max: 5,
    default: 0
  },
  total_reports: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  last_verified: {
    type: Date,
    required: true,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'disputed', 'removed'],
    default: 'active',
    index: true
  },
  ai_confidence_score: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
    default: 0.5
  },
  votes: [{
    user_id: {
      type: String,
      required: true,
      ref: 'User'
    },
    vote_type: {
      type: String,
      enum: ['up', 'down'],
      required: true
    },
    created_at: {
      type: Date,
      default: Date.now
    }
  }],
  vote_score: {
    type: Number,
    default: 0,
    min: 0
  },
  created_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Geospatial index for location queries
CommunityHotspotSchema.index({ 'location.coordinates': '2dsphere' });

// Index for state and district
CommunityHotspotSchema.index({ 'location.state': 1, 'location.district': 1 });

// Index for status and rating
CommunityHotspotSchema.index({ status: 1, community_rating: -1 });

// Index for reported_by
CommunityHotspotSchema.index({ reported_by: 1 });

// Compound index for active hotspots
CommunityHotspotSchema.index({ 
  status: 1, 
  community_rating: -1, 
  'location.state': 1 
});

// Pre-save middleware to update community_rating, total_reports, and vote_score
CommunityHotspotSchema.pre('save', function(next) {
  if (this.reports && this.reports.length > 0) {
    // Calculate average rating based on catch quality
    const qualityScores = {
      'excellent': 5,
      'good': 4,
      'average': 3,
      'poor': 2
    };
    
    const totalScore = this.reports.reduce((sum, report) => {
      return sum + (qualityScores[report.catch_quality] * report.verification_score);
    }, 0);
    
    const totalWeight = this.reports.reduce((sum, report) => sum + report.verification_score, 0);
    
    this.community_rating = totalWeight > 0 ? totalScore / totalWeight : 0;
    this.total_reports = this.reports.length;
    this.last_verified = new Date();
  }

  // Calculate vote score
  if (this.votes && this.votes.length > 0) {
    this.vote_score = this.votes.reduce((score, vote) => {
      return score + (vote.vote_type === 'up' ? 1 : -1);
    }, 0);
  }
  
  next();
});

export default mongoose.model<ICommunityHotspot>('CommunityHotspot', CommunityHotspotSchema);
