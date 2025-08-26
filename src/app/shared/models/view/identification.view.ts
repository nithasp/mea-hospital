import { getStartOfDay } from "@shared/functions/date.functions";
import { IConcurrencyRequest } from "@shared/models/interfaces/base/IConcurrency";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IIdentificationInfo } from "@shared/models/interfaces/http/IIdentification";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";

export class IdentificationViewModel implements IConcurrencyRequest {
	idUlid: string;
	id: string;
	documents: Array<IAttachment>;
	personIdentityTypeId: number;
	personIdentityTypeValue: string;
	images: Array<SwiperItemViewModel>;
	validFrom: string;
	validTo: string;
	updatedBy: IRecordedBy;
	updatedAt: string;
	recordVersion: number | undefined;

	static mapFromHttpModel(httpData: IIdentificationInfo): IdentificationViewModel {
		const viewData = new IdentificationViewModel();
		if (!httpData) {
			return viewData;
		}
		viewData.idUlid = httpData.idUlid;
		viewData.id = httpData.id;
		viewData.documents = Array.isArray(httpData.documents) ? httpData.documents : [];
		if (httpData.documents) {
			viewData.images = httpData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
		}

		if (httpData.personIdentityType) {
			viewData.personIdentityTypeId = httpData.personIdentityType.idInt;
			viewData.personIdentityTypeValue = httpData.personIdentityType.label;
		}
		viewData.validFrom = httpData.validFrom;
		viewData.validTo = httpData.validTo && getStartOfDay(httpData.validTo);
		viewData.updatedBy = httpData.updatedBy;
		viewData.updatedAt = httpData.updatedAt as string;
		viewData.recordVersion = httpData.recordVersion;
		return viewData;
	}
}
