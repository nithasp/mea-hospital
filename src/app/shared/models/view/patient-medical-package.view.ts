import { IPatientMedicalPackage } from "../interfaces/http/IPatientMedicalPackage";
import { MedicalPackageViewModel } from "./medical-package.view";

export class PatientMedicalPackageViewModel {
	alert: string | null;
	medical_package: MedicalPackageViewModel;

	static mapFromHttpModel(httpData: IPatientMedicalPackage): PatientMedicalPackageViewModel {
		const viewData = new PatientMedicalPackageViewModel();

		viewData.alert = httpData.alert;
		viewData.medical_package = MedicalPackageViewModel.mapFromHttpModel(httpData.medical_package);

		return viewData;
	}
}
