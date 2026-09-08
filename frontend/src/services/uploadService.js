import { supabase }
    from "../config/supabase";

export const uploadSupplierLogo =
    async (
        file,
        folder = "supplier_logo"
    ) => {

        const fileName =
            `${folder}/${Date.now()}-${file.name}`;

        const {
            error
        } = await supabase.storage

            .from("protrackv2-storage")

            .upload(
                fileName,
                file
            );

        if (error)
            throw error;

        const {
            data
        } = supabase.storage

            .from("protrackv2-storage")

            .getPublicUrl(
                fileName
            );

        return data.publicUrl;
    };


export const uploadFile =
    async (
        file,
        folder = "supplier_documents"
    ) => {

        const fileName =
            `${folder}/${Date.now()}-${file.name}`;

        const {
            error
        } = await supabase.storage

            .from("protrackv2-storage")

            .upload(
                fileName,
                file
            );

        if (error)
            throw error;

        const {
            data
        } = supabase.storage

            .from("protrackv2-storage")

            .getPublicUrl(
                fileName
            );

        return data.publicUrl;
    };

export const uploadTenantLogo = async (file, folder = "tenant_logo") => {

    const fileName = `${folder}/${Date.now()}-${file.name}`;

    const { error } = await supabase.storage.from('protrackv2-storage')
        .upload(fileName, file);

    if (error) throw error;

    const { data } = supabase.storage.from("protrackv2-storage").getPublicUrl(fileName);

    return data.publicUrl;
}
