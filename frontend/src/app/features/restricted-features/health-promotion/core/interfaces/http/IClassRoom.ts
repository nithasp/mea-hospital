export interface IClassRoom {
	article_type_id: number;
	description: string;
	detail: string;
  create_at: string;
  create_by: string;
	end_date: string;
	end_publish_time: string;
	flag: number;
	id: number;
	items: IitemsFile[];
	link_video: string;
	mea_coin: number;
	picture: string;
	quiz_title: IQuizTitle[];
	scores: ISores[];
	start_date: string;
	start_publish_time: string;
	status: number;
	title: string;
	update_at: string;
  views: number;
  all_level: boolean;
  level: number[];
  level_name: string[];
}

export interface IitemsFile {
	id: number;
	pathFile: string;
}

export interface IQuizTitle {
	id: number;
	question: string;
	quiz_answer: IQuizAnswer[];
}

export interface IQuizAnswer {
	answer: string;
	id: number;
	is_correct: boolean;
}

export interface ISores {
	amount: number;
	compliment: string;
	id: number;
	mea_coin: number;
}
