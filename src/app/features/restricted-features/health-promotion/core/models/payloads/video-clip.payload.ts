import { ArticleTypeEnum } from "@shared/enums/articleType.enum";
import { formatDate } from "@shared/functions/date.functions";

import { VideoClipFormModel } from "../forms/video-clip.form";

export class VideoClipPayload {
	id: number;
	article_type_id: number;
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

  all_level: boolean;
  level: any[];

	static mapFromFormModel(formData: VideoClipFormModel, articleType: ArticleTypeEnum): VideoClipPayload {
		const payload = new VideoClipPayload();
		payload.id = formData.id;
		payload.article_type_id = articleType;
		payload.title = formData.title;
		payload.status = formData.status;
		payload.description = formData.description;
		payload.mea_coin = formData.mea_coin;
		payload.start_date = formatDate(formData.start_date);
		payload.start_publish_time = formData.start_publish_time;
		payload.end_date = formatDate(formData.end_date);
		payload.end_publish_time = formData.end_publish_time;
		payload.flag = formData.flag ? 1 : 2;
		payload.link_video = formData.link_video;
    payload.all_level = formData.all_level;
    payload.level = formData.level.map(i => ({id: i}));
		return payload;
	}
}
