import { IQuizAnswer } from "./IClassRoom";

export interface IBanner {
	// common
	title: string;
	status: number;
	description: string;
	mea_coin: number;
	start_date: string;
	start_publish_time: string;
	end_date: string;
	end_publish_time: string;
	flag: number;
	link_video: string;
	detail: string;
	// quiz test
	id: number;
	question: string;
	quiz_answer: IQuizAnswer[];
	is_correct: boolean;
	amount: number;
	compliment: string;
}
