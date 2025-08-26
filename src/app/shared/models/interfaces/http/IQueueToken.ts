export interface IQueueToken {
	user_his: string;
	counter: number;
	tyw_id: string[];
	token: string;
	exp: string;
}

export interface IQueueTokenPayload {
	user_his: string;
	counter: number;
	tyw_id: string[];
}
