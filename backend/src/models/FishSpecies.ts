import mongoose, { Document, Schema } from 'mongoose';

export interface IFishSpecies extends Document {
  common_name: string;
  scientific_name: string;
  local_names: Record<string, string>;
  regions: string[];
  type_of_water: string;
  seasonal_availability: Array<{
    month: number;
    availability: 'high' | 'medium' | 'low' | 'banned';
  }>;
  regulations: {
    size_limit: number;
    seasonal_ban: {
      start_date: string; // MM-DD format
      end_date: string;   // MM-DD format
    };
    protected_status: boolean;
    catch_limit?: number;
  };
  market_info: {
    category: 'premium' | 'standard' | 'bulk' | 'banned';
    average_price: number;
    price_trends: Array<{
      date: Date;
      price: number;
    }>;
  };
  market_trends: {
    price_history: Array<{
      date: Date;
      price: number;
    }>;
    demand_seasonality: Array<{
      month: string;
      demand_score: number;
    }>;
  };
  sustainability: {
    conservation_status: string;
    reproduction_season: string;
    population_trend: 'increasing' | 'stable' | 'declining' | 'critical';
  };
  images: string[];
  description: string;
  identification_tips: string[];
}

const FishSpeciesSchema = new Schema<IFishSpecies>({
  common_name: {
    type: String,
    required: true,
    trim: true
  },
  scientific_name: {
    type: String,
    required: true,
    trim: true
  },
  local_names: {
    type: Map,
    of: String,
    default: {}
  },
  regions: [{
    type: String,
    trim: true
  }],
  type_of_water: {
    type: String,
    required: true
  },
  seasonal_availability: [{
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12
    },
    availability: {
      type: String,
      enum: ['high', 'medium', 'low', 'banned'],
      required: true
    }
  }],
  regulations: {
    size_limit: {
      type: Number,
      required: true,
      min: 0
    },
    seasonal_ban: {
      start_date: {
        type: String,
        required: true,
        match: /^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/
      },
      end_date: {
        type: String,
        required: true,
        match: /^(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$/
      }
    },
    protected_status: {
      type: Boolean,
      default: false
    },
    catch_limit: {
      type: Number,
      min: 0
    }
  },
  market_info: {
    category: {
      type: String,
      enum: ['premium', 'standard', 'bulk', 'banned'],
      required: true
    },
    average_price: {
      type: Number,
      required: true,
      min: 0
    },
    price_trends: [{
      date: {
        type: Date,
        required: true
      },
      price: {
        type: Number,
        required: true,
        min: 0
      }
    }]
  },
  market_trends: {
    price_history: [{
      date: {
        type: Date,
        required: true
      },
      price: {
        type: Number,
        required: true,
        min: 0
      }
    }],
    demand_seasonality: [{
      month: {
        type: String,
        required: true
      },
      demand_score: {
        type: Number,
        required: true,
        min: 0,
        max: 1
      }
    }]
  },
  sustainability: {
    conservation_status: {
      type: String,
      required: true,
      enum: [
        'Least Concern',
        'Near Threatened',
        'Vulnerable',
        'Endangered',
        'Critically Endangered',
        'Extinct in the Wild',
        'Extinct'
      ]
    },
    reproduction_season: {
      type: String,
      required: true
    },
    population_trend: {
      type: String,
      enum: ['increasing', 'stable', 'declining', 'critical'],
      required: true
    }
  },
  images: [{
    type: String
  }],
  description: {
    type: String,
    required: true,
    trim: true
  },
  identification_tips: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Text search index
FishSpeciesSchema.index({
  common_name: 'text',
  scientific_name: 'text',
  description: 'text',
  'local_names.$**': 'text'
});

// Index for regions
FishSpeciesSchema.index({ regions: 1 });

// Index for market category
FishSpeciesSchema.index({ 'market_info.category': 1 });

// Index for conservation status
FishSpeciesSchema.index({ 'sustainability.conservation_status': 1 });

export default mongoose.model<IFishSpecies>('FishSpecies', FishSpeciesSchema);
