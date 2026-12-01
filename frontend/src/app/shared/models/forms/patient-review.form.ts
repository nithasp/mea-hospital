/* eslint-disable prettier/prettier */
import { FormControl } from "@angular/forms";
import { IDateRange } from "@shared/models/interfaces/base/IBase";

interface IPatientReviewForm {
	isOpd: FormControl<boolean | null> | boolean | null;
	isIpd: FormControl<boolean | null> | boolean | null;
	isDental: FormControl<boolean | null> | boolean | null;
	isCheckup: FormControl<boolean | null> | boolean | null;
	IsMyVisitAndApp: FormControl<boolean | null> | boolean | null;
	speciality: FormControl<Array<string>> | Array<string>;
	dateRange: FormControl<IDateRange | null> | IDateRange | null;
}

export class PatientReviewForm implements IPatientReviewForm {
	isOpd = new FormControl<boolean | null>(false);
	isIpd = new FormControl<boolean | null>(false);
	isDental = new FormControl<boolean | null>(false);
	isCheckup = new FormControl<boolean | null>(false);
	IsMyVisitAndApp = new FormControl<boolean | null>(false);
	speciality = new FormControl<Array<string>>([], {
		nonNullable: true
	});
	dateRange = new FormControl<IDateRange | null>(null);
}

// export class PatientReviewFormModel extends ProgressStatus implements IPatientReviewForm {
//   id: string | null;
//   title: string | null;
//   content: string | null;
//   status: string | null;
//   priority: number | null;
//   start_publish_date: string | null;
//   end_publish_date: string | null;
//   category_id: string | null;
//   image_id: string | null;
//
//   static mapFromHttpData(viewData: ContentsViewModel): PatientReviewFormModel {
//     const formData = new PatientReviewFormModel();
//     formData.id = viewData.id;
//     formData.title = viewData.title;
//     formData.content = viewData.content;
//     formData.status = viewData.status;
//     formData.priority = viewData.priority;
//     formData.start_publish_date = viewData.start_publish_date;
//     formData.end_publish_date = viewData.end_publish_date;
//     formData.category_id = viewData.category_id;
//     formData.image_id = viewData.image_id;
//
//     return formData;
//   }
// }
