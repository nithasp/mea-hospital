export interface IHealthLibrary {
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
  all_level: boolean;
  level: number[];
  level_name: string[];
	// quiz test
	id: number;
	question: string;
	quiz_answer: IQuizTestAnswer[];
	is_correct: boolean;
	amount: number;
	compliment: string;
}

export interface IQuizTestAnswer {
	id: number;
	answer: string;
	is_correct: boolean;
}

export interface IAllScore {
	id: number;
	amount: number;
	compliment: string;
	mea_coin: number;
}

export interface IPicture {
	id: number;
	file_id: number;
}
