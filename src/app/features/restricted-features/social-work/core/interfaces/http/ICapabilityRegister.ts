export interface ICapabilityRegister {
	id: number;

	assessment_number: string;
	user_created_date: string;

	evaluation_date: string;
	begin_date_treatment: string;
	end_date_treatment: string;
	symptom: string;
	organs: string;
	rehabilitation: boolean; // true = เลือกส่งฟื้นฟู, false = ไม่เลือกส่งฟื้นฟู
	died: boolean; // true = เลือกเสียชีวิต, false = ไม่เลือกเสียชีวิต
	cause_death: string;
	impairment: boolean; // true = เลือกมีการสูญเสียสมรรถภาพ, false = เลือกไม่มีการสูญเสียสมรรถภาพ
	impairment_text: string;
	loss_limbs: LostLimbsType[];
}

export type LostLimbsType = {
	no: number; // ลำดับ
	detail: string; // รายละเอียด
};
