import { ComponentFixture, TestBed } from "@angular/core/testing";

import { UploadFileCmsComponent } from "./upload-file-cms.component";

describe("UploadFileCmsComponent", () => {
	let component: UploadFileCmsComponent;
	let fixture: ComponentFixture<UploadFileCmsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [UploadFileCmsComponent]
		}).compileComponents();

		fixture = TestBed.createComponent(UploadFileCmsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});
});
