import { PDF_MIME_TYPE } from "@shared/constants/utility";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IAttachmentConfig } from "@ui/attachment-view/attachment-view.interface";

export class SwiperItemViewModel implements IAttachmentConfig {
	path: string;
	width?: number;
	height?: number;
	altText: string;
	titleText: string;
	id: string;
	isPDF?: boolean;
	style?: object;

	static mapFromHttpModel(doc: IAttachment): SwiperItemViewModel {
		const attachment = new SwiperItemViewModel();
		if (!doc.mimeType) {
			const extension = doc.fileName.toLowerCase().split(".").pop();
			if (extension === "jpg" || extension === "jpeg") {
				doc.mimeType = "image/jpeg";
			} else if (extension === "png") {
				doc.mimeType = "image/png";
			} else if (extension === "pdf") {
				doc.mimeType = "application/pdf";
			} else {
				doc.mimeType = "";
			}
		}
		if (doc.mimeType === PDF_MIME_TYPE) {
			attachment.isPDF = true;
		}
		attachment.path = doc.path;
		attachment.altText = doc.originalFileName;
		attachment.titleText = doc.fileName;
		attachment.id = doc.idUlid as string;
		return attachment;
	}
}
