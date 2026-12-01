import { ImageMutiList } from "@shared/components/wrapper/upload-image/upload-image.component";
import { IPicture } from "../../interfaces/http/IHealthLibrary";
import { FaqFormModel } from "../forms/faq.form";

export class FaqPayload {
	picture: IPicture[];
  amount: number;
	detail: string;
	id: number;
	status: number;
	title: string;

	static mapFromFormModel(formData: FaqFormModel): FaqPayload {
		const payload = new FaqPayload();
		payload.id = formData.id;
		payload.title = formData.title;
		payload.status = formData.status;
		payload.detail = formData.detail;
		return payload;
	}

	mapPicture(data: ImageMutiList[]) {
		this.picture = data.map(e => ({
			file_id: e.imageId,
			id: e.id
		}));
	}
}
