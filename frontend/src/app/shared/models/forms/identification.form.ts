import { FormControl } from "@angular/forms";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { IdentificationViewModel } from "@shared/models/view/identification.view";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";

interface IIdentificationForm {
	idUlid: FormControl<string | null> | string | null;
	id: FormControl<string | null> | string | null;
	personIdentityType: FormControl<number | null> | number | null;
	validFrom: FormControl<string | null> | string | null;
	validTo: FormControl<string | null> | string | null;
	documents: FormControl<Array<IAttachment>> | Array<IAttachment>;
	deletedIdentification: FormControl<Array<string> | null> | Array<string> | null;
	addedIdentification: FormControl<Array<string> | null> | Array<string> | null;
	recordVersion?: FormControl<number | null> | number | null;
}

export class IdentificationForm implements IIdentificationForm {
	documents = new FormControl<Array<IAttachment>>([], {
		nonNullable: true
	});
	deletedItems = new FormControl<Array<string> | null>([]);
	id = new FormControl<string | null>(null);
	personIdentityType = new FormControl<number | null>(null);
	validFrom = new FormControl<string | null>(null);
	validTo = new FormControl<string | null>(null);
	deletedIdentification = new FormControl<Array<string> | null>([]);
	addedIdentification = new FormControl<Array<string> | null>([]);
	idUlid = new FormControl<string | null>(null);
	recordVersion = new FormControl<number | null>(0);
}

export class IdentificationFormModel implements IIdentificationForm {
	documents: Array<IAttachment>;
	documentsView: Array<SwiperItemViewModel>;
	id: string | null;
	idUlid: string | null;
	personIdentityType: number | null;
	validFrom: string | null;
	validTo: string | null;
	deletedIdentification: Array<string>;
	addedIdentification: Array<string>;
	updatedBy: IRecordedBy;
	updatedAt: string | null;
	recordVersion: number | undefined;

	mapImages(documents: IAttachment[]) {
		this.documentsView = Array.isArray(documents)
			? documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc))
			: [];
		this.addedIdentification = this.documentsView.map(item => item.id) as string[];
	}

	static mapFromViewModel(viewData: IdentificationViewModel): IdentificationFormModel {
		const formData = new IdentificationFormModel();
		formData.id = viewData.id;
		formData.idUlid = viewData.idUlid;
		formData.documents = viewData.documents;
		formData.personIdentityType = viewData.personIdentityTypeId;
		formData.validFrom = viewData.validFrom;
		formData.validTo = viewData.validTo;
		formData.documentsView = Array.isArray(viewData.documents)
			? viewData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc))
			: [];
		formData.updatedBy = viewData.updatedBy;
		formData.updatedAt = viewData.updatedAt;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
