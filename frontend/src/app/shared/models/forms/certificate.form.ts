import { FormControl } from "@angular/forms";
import { ProgressStatus } from "@shared/models/computed-classes/progress-status";
import { IAttachment } from "@shared/models/interfaces/http/IAttachment";
import { IRecordedBy } from "@shared/models/interfaces/http/IRecordedBy";
import { CertificateViewModel } from "@shared/models/view/certificate.view";
import { SwiperItemViewModel } from "@shared/models/view/image-swiper.view";

interface ICertificateForm {
	idUlid: FormControl<string | null> | string | null;
	title: FormControl<string | null> | string | null;
	number: FormControl<string | null> | string | null;
	issueDate: FormControl<string | null> | string | null;
	expireDate: FormControl<string | null> | string | null;
	documents: FormControl<Array<IAttachment>> | Array<IAttachment>;
	deletedCertificate: FormControl<Array<string> | null> | Array<string> | null;
	addedCertificate: FormControl<Array<string> | null> | Array<string> | null;
	recordVersion?: FormControl<number | null> | number | null;
}

export class CertificateForm implements ICertificateForm {
	idUlid = new FormControl<string | null>(null);
	title = new FormControl<string | null>(null, {
		nonNullable: true
	});
	number = new FormControl<string | null>(null, {
		nonNullable: true
	});
	issueDate = new FormControl<string | null>(null, {
		nonNullable: true
	});
	expireDate = new FormControl<string | null>(null);
	documents = new FormControl<Array<IAttachment>>([], {
		nonNullable: true
	});
	deletedCertificate = new FormControl<Array<string> | null>([]);
	addedCertificate = new FormControl<Array<string> | null>([]);
	recordVersion = new FormControl<number | null>(null);
}

export class CertificateFormModel extends ProgressStatus implements ICertificateForm {
	idUlid: string | null;
	staffIdUlid: string | null;
	title: string | null;
	number: string | null;
	issueDate: string | null;
	expireDate: string | null;
	documents: Array<IAttachment>;
	images: Array<SwiperItemViewModel>;
	addedCertificate: Array<string>;
	deletedCertificate: Array<string>;
	updatedBy: IRecordedBy | null;
	updatedAt: string | null;
	recordVersion: number | undefined;

	static mapFromViewModel(viewData: CertificateViewModel): CertificateFormModel {
		const formData = new CertificateFormModel();
		formData.staffIdUlid = viewData.staffIdUlid;
		formData.idUlid = viewData.idUlid;
		formData.title = viewData.title;
		formData.number = viewData.number;
		formData.issueDate = viewData.issueDate;
		formData.expireDate = viewData.expireDate;
		if (viewData.documents) {
			formData.documents = [...viewData.documents];
			formData.images = viewData.documents.map(doc => SwiperItemViewModel.mapFromHttpModel(doc));
			formData.addedCertificate = formData.images.map(item => item.id) as string[];
		} else {
			formData.images = [];
			formData.addedCertificate = [];
		}
		formData.updatedBy = viewData.updatedBy;
		formData.updatedAt = viewData.updatedAt;
		formData.recordVersion = viewData.recordVersion;
		return formData;
	}
}
