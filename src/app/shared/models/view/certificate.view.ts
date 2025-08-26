import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { ICertificate } from "@shared/models/interfaces/http/ICertificate";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";

export class CertificateViewModel implements IConcurrencyRequest {
	idUlid: string;
	staffIdUlid: string;
	title: string;
	number: string;
	issueDate: string;
	expireDate: string;
	documents: Array<IAttachment>;
	images: Array<SwiperItemViewModel>;
	updatedBy: IRecordedBy;
	updatedAt: string;
	recordVersion: number | undefined;

	static mapFromHttpModel(httpData: ICertificate): CertificateViewModel {
		const viewData = new CertificateViewModel();
		viewData.idUlid = httpData.idUlid;
		viewData.staffIdUlid = httpData.staffIdUlid;
		viewData.title = httpData.title;
		viewData.number = httpData.number;
		viewData.issueDate = httpData.issueDate;
		viewData.expireDate = httpData.expireDate;
		viewData.documents = Array.isArray(httpData.documents) ? httpData.documents : [];
		if (httpData.documents) {
			viewData.images = httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
		}
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}
