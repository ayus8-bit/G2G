export interface LineItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  benchmarkPrice?: number;
  variance?: number;
}

export interface AnalysisResult {
  summary: string;
  total_quote_value: number;
  recommended_counter_offer: number;
  estimated_savings: number;
  risk_flags: string[];
  high_priority_items: string[];
  negotiation_strategy: string;
  draft_email: string;
  risk_score: "Low" | "Medium" | "High";
  line_items: LineItem[];
  decision: "ACCEPT" | "NEGOTIATE";
  decision_justification: string;
  negotiation_log: {
    step: string;
    action: string;
    timestamp: string;
  }[];
  conversation: {
    role: "AGENT" | "VENDOR";
    message: string;
    timestamp: string;
  }[];
}

export interface Benchmark {
  id: number;
  item_name: string;
  unit_price: number;
  currency: string;
  purchase_date: string;
  vendor_name: string;
}

export interface NegotiationHistory {
  id: number;
  vendor_name: string;
  original_quote: number;
  counter_offer: number;
  final_price: number;
  status: string;
  created_at: string;
}
