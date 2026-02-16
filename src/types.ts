export interface Database {
  public: {
    Tables: {
      polls: {
        Row: {
          id: string;
          question: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          question: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          question?: string;
          created_at?: string;
        };
      };
      poll_options: {
        Row: {
          id: string;
          poll_id: string;
          option_text: string;
          option_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          option_text: string;
          option_order: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          poll_id?: string;
          option_text?: string;
          option_order?: number;
          created_at?: string;
        };
      };
      votes: {
        Row: {
          id: string;
          poll_id: string;
          option_id: string;
          voter_fingerprint: string;
          ip_hash: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          poll_id: string;
          option_id: string;
          voter_fingerprint: string;
          ip_hash: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          poll_id?: string;
          option_id?: string;
          voter_fingerprint?: string;
          ip_hash?: string;
          created_at?: string;
        };
      };
    };
  };
}

export interface Poll {
  id: string;
  question: string;
  created_at: string;
}

export interface PollOption {
  id: string;
  poll_id: string;
  option_text: string;
  option_order: number;
  created_at: string;
}

export interface Vote {
  id: string;
  poll_id: string;
  option_id: string;
  voter_fingerprint: string;
  ip_hash: string;
  created_at: string;
}

export interface PollWithOptions extends Poll {
  options: PollOption[];
}

export interface VoteCount {
  option_id: string;
  count: number;
}
