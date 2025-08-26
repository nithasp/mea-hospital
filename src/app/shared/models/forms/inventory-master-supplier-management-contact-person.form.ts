import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { IAttachment } from "../interfaces/http/IAttachment";
import { IBucketAttachment } from "../interfaces/http/IBucketAttachment";

interface IInventoryMasterSupplierManagementContactPersonForm {
	id: FormControl<number | null>;
	imagePath?: FormControl<string | null> | string | null;
	logoDocIdUlid?: FormControl<IAttachment | any> | IAttachment | any;
	person_id: FormControl<string | null> | string | null;
	title: FormControl<number | null>;
	nick_name: FormControl<string | null> | string | null;
	line_id: FormControl<string | null> | string | null;
	email: FormControl<string | null> | string | null;
	designation: FormControl<string | null> | string | null;
	main_field: FormControl<string | null> | string | null;
	note: FormControl<string | null> | string | null;
	is_active: FormControl<number | null>;
	gender: FormControl<number | null>;
	profile_image: FormControl<any[] | null>;
	start_date: FormControl<string | null> | string | null;
	end_date: FormControl<string | null> | string | null;
	contact_info: FormControl<any | null> | string | null;
	supplier_id: FormControl<number | null>;
	vendor_id: FormControl<number | null>;
	person_name: FormControl<string | null> | string | null;
}

export class InventoryMasterSupplierManagementContactPersonForm  implements IInventoryMasterSupplierManagementContactPersonForm {
	id = new FormControl<number | null>(null);
    imagePath = new FormControl<string | null>(null);
    logoDocIdUlid = new FormControl<IAttachment | any>(null);
	person_id = new FormControl<string | null>(null,{ validators: [Validators.required], nonNullable: true });
	title= new FormControl<number | null>(null,{ validators: [Validators.required], nonNullable: true });
	nick_name = new FormControl<string | null>(null);
	line_id = new FormControl<string | null>(null);
	email = new FormControl<string | null>(null);
	designation = new FormControl<string | null>(null);
	main_field = new FormControl<string | null>(null);
	note = new FormControl<string | null>(null);
	is_active= new FormControl<number | null>(0);
	gender= new FormControl<number | null>(null);
	profile_image= new FormControl<any>(null);
	start_date = new FormControl<string | null>(null);
	end_date = new FormControl<string | null>(null);
	contact_info = new FormControl<any | null>(null);
	supplier_id = new FormControl<number | null>(null);
	vendor_id = new FormControl<number | null>(null);
	person_name = new FormControl<string | null>(null, { validators: [Validators.required], nonNullable: true });
	
}

export class InventoryMasterSupplierManagementContactPersonFormModel {
	id?: number | null;
    imagePath?: string | null;
    logoDocIdUlid?: IAttachment | any;
	person_id: string | null;
	title: number | null;
	nick_name: string | null;
	line_id: string | null;
	email: string | null;
	designation: string | null;
	main_field: string | null;
	note: string | null;
	is_active: number | null;
	gender: number | null;
	profile_image: any;
	start_date: string | null;
	end_date: string | null;
	contact_info: any[];
	supplier_id: number | null;
	vendor_id: number | null;
	person_name: string | null;
	
	static mapFromViewModel(viewData: any): InventoryMasterSupplierManagementContactPersonFormModel {
		const formData = new InventoryMasterSupplierManagementContactPersonFormModel();

		formData.id = viewData.id;
		formData.id = viewData.id;
		formData.person_id = viewData.person_id;
		formData.title = viewData.title;
		formData.nick_name = viewData.nick_name;
		formData.line_id = viewData.line_id;
		formData.email = viewData.email;
		formData.designation = viewData.designation;
		formData.main_field = viewData.main_field;
		formData.note = viewData.note;
		formData.is_active = viewData.is_active;
		formData.gender = viewData.gender;
		formData.profile_image = viewData.profile_image.filter((file: IBucketAttachment) => file.type === "image");
		formData.start_date = viewData.start_date;
		formData.end_date = viewData.end_date;
		formData.contact_info = viewData.contact_info;
		formData.supplier_id = viewData.supplier_id;
		formData.vendor_id = viewData.vendor_id;
		formData.person_name = viewData.person_name;
		return formData;
	}
}