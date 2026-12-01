export interface IFaq {
	amount: number;
	detail: string;
	id: number;
	picture: IFaqPicture[];
	status: number;
	title: string;
  start_date: string;
	start_publish_time: string;
  end_date: string;
	end_publish_time: string;
  create_by: string;
	create_at: string;
	update_at: string;
}

export interface IFaqPicture {
	id: number;
	pathFile: string;
}
