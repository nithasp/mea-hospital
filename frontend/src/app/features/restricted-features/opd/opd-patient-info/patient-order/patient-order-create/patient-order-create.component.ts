import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { OrderTypeEnum } from "@shared/enums/ipd-order-sheet.enm";
import { PatientOrderTpeEnum } from "@shared/enums/patient-order-type.enum";
import { PatientOrderForm } from "@shared/models/forms/patient-order.form";
import { PatientOrderFavoriteForm } from "@shared/models/forms/patient-order-favorite.form";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPatientOrderOutlet } from "@shared/models/interfaces/http/IPatientOrderOutlet";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-patient-order-create",
	templateUrl: "./patient-order-create.component.html",
	styleUrls: ["./patient-order-create.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientOrderCreateComponent implements OnInit, OnChanges {
	@Input({ required: true }) patientOrderForm: FormGroup<PatientOrderForm> | FormGroup<PatientOrderFavoriteForm>;
	@Input({ required: true }) severityList: IChipSet[] = [];
	@Input({ required: true }) outletsList: Array<AutoCompleteOption<IPatientOrderOutlet>> = [];
	@Input({ required: true }) masterTypes: IPageableData<IMasterData>;
	@Input({ required: true }) staffTypes: IMasterData | undefined;
	@Input({ required: true }) reset: boolean;
	@Input() isFavoriteOrder: boolean = false;
	@Input() isMasterPackage: boolean = false;
	@Input() mode: "add" | "edit" = "add";
	@Input() shouldCheckHistory: boolean = true;
	@Input() reOrderData: any = {};
	@Input() preOrders: boolean = false;
	@Input() componentFrom: string = "";
	@Input() orderTypeList: Array<AutoCompleteOption<any>> = [];
	@Input() orderTypeColor: Map<string, StatusEnum>;
	@Input() placedOrderEdit: boolean = false;
	@Input() visitOrderType: "IPD" | "OPD";
	@Input() displayPreviousVisitMedicationAlert: boolean = false;
	@Input() medicalPackage: boolean = false;

	@Output() blockingOrder: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() medicationOrderConfirmation: EventEmitter<Array<string>> = new EventEmitter<Array<string>>();
	@Output() selectedCatalogChange: EventEmitter<Array<IChipSet>> = new EventEmitter<Array<IChipSet>>();
	@Output() deleteCatalogClicked = new EventEmitter<number | string>();
	@Output() placedOrderEditdeleteClicked = new EventEmitter<number | string>();

	public showCatalogSearch: boolean = true;
	public selectedCatalogType: string = "radiology";

	constructor(private cdr: ChangeDetectorRef, private _activatedRoute: ActivatedRoute) {}

	public catalogSearchParent = [
		{ id: "medical_package", value: "Medical Package", iconPrefix: "plan-details", count: 130, selected: false },
		{ id: "medication", value: "Medication", iconPrefix: "capsule-pill", count: 700, selected: false },
		{ id: "radiology", value: "Radiology", iconPrefix: "x-ray-symbol", count: 1000, selected: true },
		{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask", count: 350, selected: false },
		{ id: "nutrition", value: "Nutrition", iconPrefix: "hot_meal", count: 350, selected: false },
		{ id: "blood", value: "Blood", iconPrefix: "blood", count: 600, selected: false },
		{ id: "procedure_service", value: "Procedure & Service", iconPrefix: "injection", count: 230, selected: false },
		{ id: "supply", value: "Supply", iconPrefix: "supply", count: 950, selected: false }
	];
	public catalogChips: IChipSet[];
	public selectedCatalogs: IChipSet[] = [];

	public previousOrdersRadiology: any = {};
	public previousOrdersLab: any = {};
	public previousOrdersService: any = {};
	public previousOrdersSupply: any = {};
	public ordersMedication: any = {};
	public previousOrdersNutrition: any = {};
	public orderTypeListWithHomeMed: Array<AutoCompleteOption<any>> = [];

	ngOnInit(): void {
		const source_module = this._activatedRoute.snapshot.data["source_module"];

		switch (source_module) {
			case "lab-report":
				this.catalogChips = [{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" }];
				this.catalogSearchParent = [
					{
						id: "lab",
						value: "Lab",
						iconPrefix: "erlenmeyer-flask",
						count: 350,
						selected: false
					}
				];
				break;
			case "lab-appointment":
				this.catalogChips = [{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" }];
				this.catalogSearchParent = [
					{
						id: "lab",
						value: "Lab",
						iconPrefix: "erlenmeyer-flask",
						count: 350,
						selected: false
					}
				];
				break;
			case "radiology-report":
				this.catalogChips = [{ id: "radiology", value: "Radiology", iconPrefix: "x-ray-symbol" }];
				this.catalogSearchParent = [
					{
						id: "radiology",
						value: "Radiology",
						iconPrefix: "x-ray-symbol",
						count: 350,
						selected: false
					}
				];
				break;
			case "procedure-service":
				this.catalogChips = [
					{
						id: "procedure_service",
						value: "Procedure & Service",
						iconPrefix: "injection"
					}
				];
				break;
			case "medical-code":
				this.catalogChips = [
					{ id: "medication", value: "Medication", iconPrefix: "capsule-pill" },
					{ id: "radiology", value: "Radiology", iconPrefix: "x-ray-symbol" },
					{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" },
					{ id: "procedure_service", value: "Procedure & Service", iconPrefix: "injection" },
					{ id: "supply", value: "Supply", iconPrefix: "supply" },
					{ id: "custom", value: "Custom", iconPrefix: "custom" }
				];
				break;

			default:
				this.catalogChips = [
					// { id: "medical_package", value: "Medical Package", iconPrefix: "plan-details" },
					{ id: "medication", value: "Medication", iconPrefix: "capsule-pill" },
					{ id: "radiology", value: "Radiology", iconPrefix: "x-ray-symbol" },
					{ id: "lab", value: "Lab", iconPrefix: "erlenmeyer-flask" },
					{ id: "nutrition", value: "Nutrition", iconPrefix: "hot_meal" },
					{ id: "blood", value: "Blood", iconPrefix: "blood" },
					{ id: "procedure_service", value: "Procedure & Service", iconPrefix: "injection" },
					{ id: "supply", value: "Supply", iconPrefix: "supply" }
				];
				break;
		}

		if (this.preOrders && source_module !== "medical-code") {
			const idsToRemove = ["blood", "medical_package", "custom", "favorite"];
			this.catalogChips = this.catalogChips.filter((chip: any) => !idsToRemove.includes(chip.id));
			this.catalogSearchParent = this.catalogSearchParent.filter((search: any) => !idsToRemove.includes(search.id));
		}

		if (
			this.componentFrom === PatientOrderTpeEnum.ORDER_SHEET &&
			source_module !== "procedure-service" &&
			source_module !== "lab-report" &&
			source_module !== "radiology-report"
		) {
			this.catalogChips.push({ id: "custom", value: "Custom", iconPrefix: "custom" });
			this.catalogChips = this.catalogChips.filter((chip: any) => !["medical_package", "blood"].includes(chip.id));
		}

		if (this.displayPreviousVisitMedicationAlert) this.fetchPreviousVisitMedicationAlert();
	}

	ngOnChanges(changes: SimpleChanges): void {
		if (changes["reset"] && !changes["reset"].firstChange) {
			this.selectedCatalogs = [];
			this.catalogChips.forEach(row => {
				delete row.status;
				if (row.isClicked === true) {
					this.clearingSearchSelectedValue(row.id.toString());
					if (row.id === "medication") {
						this.blockingOrder.emit(false);
					}
				}
				row.isClicked = false;
			});
		}
		if (changes["reOrderData"]) {
			this.reOrderSelection();
		}
		if (changes["orderTypeList"]) {
			this.orderTypeListWithHomeMed = this.orderTypeList;
			this.orderTypeList = this.orderTypeList.filter(
				_x => _x.value != OrderTypeEnum.HOME_MED && _x.value != OrderTypeEnum.STATS
			);
		}
	}

	public onSearchOrderSelected(selectedData: any) {
		this.showCatalogSearch = false;
		document.documentElement.style.setProperty("--popover-height", "300px");
		const orderData = selectedData.data;
		const selectedCatalog = this.catalogChips.find(row => row.id === this.selectedCatalogType);
		const isAlreadySelected = this.selectedCatalogs.find(row => row.id === this.selectedCatalogType);
		if (selectedCatalog && !isAlreadySelected) this.catalogClicked(selectedCatalog);
		switch (this.selectedCatalogType) {
			case "lab":
				this.previousOrdersLab = { data: orderData };
				break;
			case "radiology":
				this.previousOrdersRadiology = { data: orderData };
				break;
			case "procedure_service":
				this.previousOrdersService = { data: orderData };
				break;
			case "supply":
				this.previousOrdersSupply = { data: orderData };
				break;
			case "medication":
				this.ordersMedication = { data: orderData };
				break;
			case "nutrition":
				this.previousOrdersNutrition = { data: orderData };
				break;
			default:
				break;
		}
	}

	public reOrderSelection() {
		if (this.reOrderData?.lab?.length) {
			this.setReOrderLab();
		}
		if (this.reOrderData?.radiology?.length) {
			this.setReOrderRadiology();
		}
		if (this.reOrderData?.procedure_service?.length) {
			this.setReOrderProcedureService();
		}
		if (this.reOrderData?.supply?.length) {
			this.setReOrderSupply();
		}
		if (this.reOrderData?.medication?.length) {
			this.setReOrderMedication();
		}
		if (this.reOrderData?.nutrition?.length) {
			this.setReOrderNutrition();
		}
	}

	private setReOrderNutrition() {
		const selectedCatalog = this.catalogChips.find(row => row.id === "nutrition");
		const isAlreadySelected = this.selectedCatalogs.find(row => row.id === "nutrition");
		if (selectedCatalog && !isAlreadySelected) this.catalogClicked(selectedCatalog);
		this.reOrderData.nutrition.forEach((row: any) => {
			const selectedCatalogIndex = this.selectedCatalogs.findIndex(item => item.id === "nutrition");
			const selectedIndex = this.catalogChips.findIndex(item => item.id === "nutrition");
			if (selectedCatalogIndex > -1) {
				(() => {
					this.catalogChips[selectedIndex].isClicked = !this.catalogChips[selectedIndex].isClicked;

					this.previousOrdersNutrition = { data: row.value };
					this.cdr.detectChanges();
				})();
			}
		});
	}

	private setReOrderMedication() {
		const selectedCatalog = this.catalogChips.find(row => row.id === "medication");
		const isAlreadySelected = this.selectedCatalogs.find(row => row.id === "medication");
		if (selectedCatalog && !isAlreadySelected) this.catalogClicked(selectedCatalog);
		this.reOrderData.medication.forEach((row: any) => {
			const selectedCatalogIndex = this.selectedCatalogs.findIndex(item => item.id === "medication");
			const selectedIndex = this.catalogChips.findIndex(item => item.id === "medication");
			if (selectedCatalogIndex > -1) {
				(() => {
					this.catalogChips[selectedIndex].isClicked = !this.catalogChips[selectedIndex].isClicked;
					this.ordersMedication = { data: row.value };
					this.cdr.detectChanges();
				})();
			}
		});
	}

	private setReOrderSupply() {
		const selectedCatalog = this.catalogChips.find(row => row.id === "supply");
		const isAlreadySelected = this.selectedCatalogs.find(row => row.id === "supply");
		if (selectedCatalog && !isAlreadySelected) this.catalogClicked(selectedCatalog);
		this.reOrderData.supply.forEach((row: any) => {
			const selectedCatalogIndex = this.selectedCatalogs.findIndex(item => item.id === "supply");
			const selectedIndex = this.catalogChips.findIndex(item => item.id === "supply");
			if (selectedCatalogIndex > -1) {
				(() => {
					this.catalogChips[selectedIndex].isClicked = !this.catalogChips[selectedIndex].isClicked;
					this.previousOrdersSupply = { data: row.value };
					this.cdr.detectChanges();
				})();
			}
		});
	}

	private setReOrderProcedureService() {
		const selectedCatalog = this.catalogChips.find(row => row.id === "procedure_service");
		const isAlreadySelected = this.selectedCatalogs.find(row => row.id === "procedure_service");
		if (selectedCatalog && !isAlreadySelected) this.catalogClicked(selectedCatalog);
		this.reOrderData.procedure_service.forEach((row: any) => {
			const selectedCatalogIndex = this.selectedCatalogs.findIndex(item => item.id === "procedure_service");
			const selectedIndex = this.catalogChips.findIndex(item => item.id === "procedure_service");
			if (selectedCatalogIndex > -1) {
				(() => {
					this.catalogChips[selectedIndex].isClicked = !this.catalogChips[selectedIndex].isClicked;
					this.previousOrdersService = { data: row.value };
					this.cdr.detectChanges();
				})();
			}
		});
	}

	private setReOrderRadiology() {
		const selectedCatalog = this.catalogChips.find(row => row.id === "radiology");
		const isAlreadySelected = this.selectedCatalogs.find(row => row.id === "radiology");
		if (selectedCatalog && !isAlreadySelected) this.catalogClicked(selectedCatalog);
		this.reOrderData.radiology.forEach((row: any) => {
			const selectedCatalogIndex = this.selectedCatalogs.findIndex(item => item.id === "radiology");
			const selectedIndex = this.catalogChips.findIndex(item => item.id === "radiology");
			if (selectedCatalogIndex > -1) {
				(() => {
					this.catalogChips[selectedIndex].isClicked = !this.catalogChips[selectedIndex].isClicked;
					this.previousOrdersRadiology = { data: row.value };
					this.cdr.detectChanges();
				})();
			}
		});
	}

	private setReOrderLab() {
		const selectedCatalog = this.catalogChips.find(row => row.id === "lab");
		const isAlreadySelected = this.selectedCatalogs.find(row => row.id === "lab");
		if (selectedCatalog && !isAlreadySelected) this.catalogClicked(selectedCatalog);
		this.reOrderData.lab.forEach((row: any) => {
			const selectedCatalogIndex = this.selectedCatalogs.findIndex(item => item.id === "lab");
			const selectedIndex = this.catalogChips.findIndex(item => item.id === "lab");
			if (selectedCatalogIndex > -1) {
				(() => {
					this.catalogChips[selectedIndex].isClicked = !this.catalogChips[selectedIndex].isClicked;
					this.previousOrdersLab = { data: row.value };
					this.cdr.detectChanges();
				})();
			}
		});
	}

	public catalogSearchClicked() {
		if (!this.showCatalogSearch) this.showCatalogSearch = true;
		document.documentElement.style.setProperty("--popover-height", "100vh");
	}

	onSelectSearchCatalog(selectedIndex: number) {
		if (this.selectedCatalogType !== this.catalogSearchParent[selectedIndex].id) {
			this.selectedCatalogType = this.catalogSearchParent[selectedIndex].id;
		}
		this.catalogSearchParent.forEach((item, i) => (item.selected = i === selectedIndex));
	}

	public catalogClicked(catalog: IChipSet) {
		const selectedCatalogIndex = this.selectedCatalogs.findIndex(row => row.id === catalog.id);
		const selectedIndex = this.catalogChips.findIndex(row => row.id === catalog.id);

		if (selectedCatalogIndex > -1) {
			this.catalogChips[selectedIndex].isClicked = !this.catalogChips[selectedIndex].isClicked;

			if (this.catalogChips[selectedIndex].isClicked) {
				this.catalogChips[selectedIndex].status = "primary";

				this.selectedCatalogs.push(this.catalogChips[selectedIndex]);
				this.selectedCatalogChange.emit(this.selectedCatalogs);
			} else {
				if (this.catalogChips[selectedIndex].id.toString() === "medication") {
					this.blockingOrder.emit(false);
				}
				this.clearingSearchSelectedValue(this.catalogChips[selectedIndex].id.toString());
				switch (this.catalogChips[selectedIndex].id) {
					case "radiology":
						this.patientOrderForm.controls.radiology.controls.items.clear();
						break;

					case "lab":
						this.patientOrderForm.controls.lab.controls.items.clear();
						break;

					case "supply":
						this.patientOrderForm.controls.supply.controls.items.clear();
						break;

					case "procedure_service":
						this.previousOrdersService = {};
						this.patientOrderForm.controls.procedure.controls.items.clear();
						break;

					case "medication":
						this.patientOrderForm.controls.medication.controls.items.clear();
						break;

					case "nutrition":
						this.patientOrderForm.controls.nutrition.controls.items.clear();
						break;

					default:
						break;
				}
				delete this.catalogChips[selectedIndex].status;
				this.selectedCatalogs.splice(selectedCatalogIndex, 1);
				this.selectedCatalogChange.emit(this.selectedCatalogs);
				this.deleteCatalogClicked.emit(catalog.id as string);
			}
		} else {
			this.catalogChips[selectedIndex] = {
				...this.catalogChips[selectedIndex],
				isClicked: true,
				status: "primary"
			};

			this.selectedCatalogs.push(this.catalogChips[selectedIndex]);
			this.selectedCatalogChange.emit(this.selectedCatalogs);
		}
	}

	public patchOrders(catalog: IChipSet) {
		const selectedCatalogIndex = this.selectedCatalogs.findIndex(row => row.id === catalog.id);
		const selectedIndex = this.catalogChips.findIndex(row => row.id === catalog.id);

		this.catalogChips[selectedIndex] = {
			...this.catalogChips[selectedIndex],
			isClicked: true,
			status: "primary"
		};

		if (selectedCatalogIndex === -1) this.selectedCatalogs.push(this.catalogChips[selectedIndex]);
		this.selectedCatalogChange.emit(this.selectedCatalogs);
	}

	clearingSearchSelectedValue(catalogName: string) {
		switch (catalogName) {
			case "radiology":
				this.previousOrdersRadiology = { data: null };
				break;

			case "lab":
				this.previousOrdersLab = { data: null };
				break;

			case "procedure_service":
				this.previousOrdersService = { data: null };
				break;

			case "supply":
				this.previousOrdersSupply = { data: null };
				break;

			case "medication":
				this.ordersMedication = { data: null };
				break;

			case "nutrition":
				this.previousOrdersNutrition = { data: null };
				break;

			default:
				break;
		}
	}

	public removeCatalog(catalogId: number | string) {
		const selectedCatalogIndex = this.selectedCatalogs.findIndex(row => row.id === catalogId);
		const selectedIndex = this.catalogChips.findIndex(row => row.id === catalogId);

		if (selectedCatalogIndex > -1) {
			this.catalogChips[selectedIndex].isClicked = false;

			delete this.catalogChips[selectedIndex].status;

			this.selectedCatalogs.splice(selectedCatalogIndex, 1);
			this.selectedCatalogChange.emit(this.selectedCatalogs);
		}
		if (catalogId === "medication") {
			this.blockingOrder.emit(false);
		}
		this.deleteCatalogClicked.emit(catalogId);
		this.clearingSearchSelectedValue(catalogId.toString());
	}

	public deleteInitiated(event: any) {
		this.placedOrderEditdeleteClicked.emit(event);
	}

	private fetchPreviousVisitMedicationAlert() {}
}
