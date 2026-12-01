export class InventoryMasterPrincipleViewModel {
	id: number;
	principleId: number;
	principleName: string;
	principleContactPerson: string;

	static mapFromHttpModel(httpData: any): InventoryMasterPrincipleViewModel[] {
		return httpData.vendor_principle?.map((principle: any) => {
			const viewModel = new InventoryMasterPrincipleViewModel();
			viewModel.id = principle.id;
			viewModel.principleId = principle.principle_id.id;
			viewModel.principleName = principle.principle_name;
			viewModel.principleContactPerson = principle.principle_contact_person;
			return viewModel;
		});
	}
}

export class InventoryMasterManufacturerViewModel {
	id: number;
	manufacturerId: number;
	manufacturerName: string;
	manufacturerContactPerson: string;

	static mapFromHttpModel(httpData: any): InventoryMasterManufacturerViewModel[] {
		return httpData.vendor_manufacturer?.map((manufacturer: any) => {
			const viewModel = new InventoryMasterManufacturerViewModel();
			viewModel.id = manufacturer.id;
			viewModel.manufacturerId = manufacturer.manufacturer_id?.id;
			viewModel.manufacturerName = manufacturer.manufacturer_name;
			viewModel.manufacturerContactPerson = manufacturer.manufacturer_contact_person;
			return viewModel;
		});
	}
}
