import { Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormControl, FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ShortcutEnum } from "@shared/enums/shortcut.enum";
import { SystematicFormModel } from "@shared/models/forms/systematic.form";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { PhysicalExaminationViewModel } from "@shared/models/view/chief-complaint.view";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-physical-examination",
	templateUrl: "./physical-examination.component.html",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PhysicalExaminationComponent extends BaseComponent implements OnInit {
	@Input() physicalExaminationData: PhysicalExaminationViewModel;

	viewMode = "tab1";
	subViewMode = "subTab1";
	healthCheckValue: string = "";
	healthCheck = [
		{
			value: "normal",
			label: "Normal",
			checked: false
		},
		{
			value: "abnormal",
			label: "AbNormal",
			checked: true
		},
		{
			value: "na",
			label: "NA",
			checked: false
		}
	];
	systematicForm: FormArray<FormGroup<SystematicFormModel>>;

	inputProgress = new FormControl(
		"A design system for enterprise-level products. Create an efficient and enjoyable work experience."
	);

	options: Array<AutoCompleteOption<any>> = [
		{
			id: 1,
			value: "ICD10",
			data: null
		},
		{
			id: 2,
			value: "ICD09",
			data: null
		},
		{
			id: 3,
			value: "ICD08",
			data: null
		},
		{
			id: 4,
			value: "ICD07",
			data: null
		}
	];
	organizationId: string;
	isResetTemplate = false;
	shortcutEnum = ShortcutEnum;

	constructor(
		private formBuilder: FormBuilder,
		private companyWrapperService: CompanyWrapperService,
		private opdWrapperService: OpdWrapperService
	) {
		super();
	}

	templateOptions = (pageConfig: ICommonFilters, search: string) => {
		return this.opdWrapperService.getPhysicalExaminationTemplate(this.organizationId);
	};

	ngOnInit() {
		this.getCurrentCompanyDetails();
		this.initComponent();
		this.setHealthCheckValue();
	}

	setHealthCheckValue() {
		this.healthCheckValue = "abnormal";
	}

	getCurrentCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data?.idUlid;
					this.isResetTemplate = !this.isResetTemplate;
				}
			});
	}

	initComponent() {
		this.systematicForm = this.formBuilder.array<FormGroup<SystematicFormModel>>([]);
	}

	protected readonly onselectionchange = onselectionchange;

	onHealthCheckChange(value: string) {
		this.healthCheckValue = value;
		console.log("=====>", value);
	}
}
