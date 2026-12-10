
import type { SupabaseClient } from "npm:@supabase/supabase-js@^2";

interface CreateInvitationParams {
    supabaseAdmin: SupabaseClient;
    organizationId: string;
    invitedBy: string;
    name: string;
    email: string;
    roleId: string;
}

interface ServiceResult {
    success: boolean;
    error?: string;
}

export async function createOrganizationInvitation({
    supabaseAdmin,
    organizationId,
    invitedBy,
    name,
    email,
    roleId,
}: CreateInvitationParams): Promise<ServiceResult> {
    // Diagnóstico: verificar se o cliente consegue consultar roles.
    const { data: roleTest, error: roleTestError } = await supabaseAdmin
        .from("roles")
        .select("id")
        .limit(1);

    console.log("Teste de leitura administrativa:", {
        success: !roleTestError,
        rows: roleTest?.length ?? null,
        error: roleTestError
            ? {
                code: roleTestError.code,
                message: roleTestError.message,
            }
            : null,
    });

    // Buscar o papel selecionado para o convite.
    const { data: role, error: roleError } = await supabaseAdmin
        .from("roles")
        .select("id, slug")
        .eq("id", roleId)
        .maybeSingle();

    if (roleError || !role) {
        console.error("Falha ao consultar papel:", {
            roleId,
            roleError: roleError
                ? {
                    code: roleError.code,
                    message: roleError.message,
                    details: roleError.details,
                    hint: roleError.hint,
                }
                : null,
            roleFound: Boolean(role),
        });

        return {
            success: false,
            error: roleError
                ? `Erro ao consultar papel: ${roleError.message}`
                : `Papel não encontrado para o ID: ${roleId}`,
        };
    }

    if (role.slug === "owner") {
        return {
            success: false,
            error: "Não é permitido convidar usuários como proprietário.",
        };
    }

    // Verificar se já existe um convite pendente para o mesmo e-mail.
    const {
        data: existingInvitation,
        error: invitationQueryError,
    } = await supabaseAdmin
        .from("organization_invitations")
        .select("id, status, expires_at")
        .eq("organization_id", organizationId)
        .ilike("email", email)
        .eq("status", "pending")
        .maybeSingle();

    if (invitationQueryError) {
        console.error(
            "Erro ao consultar convites existentes:",
            invitationQueryError,
        );

        return {
            success: false,
            error: "Não foi possível verificar convites existentes.",
        };
    }

    if (
        existingInvitation &&
        new Date(existingInvitation.expires_at).getTime() > Date.now()
    ) {
        return {
            success: false,
            error: "Já existe um convite pendente para esse e-mail.",
        };
    }

    // Expirar convite anterior vencido.
    if (existingInvitation) {
        const { error: expireError } = await supabaseAdmin
            .from("organization_invitations")
            .update({
                status: "expired",
                updated_at: new Date().toISOString(),
            })
            .eq("id", existingInvitation.id);

        if (expireError) {
            console.error("Erro ao expirar convite:", expireError);

            return {
                success: false,
                error: "Não foi possível atualizar o convite anterior.",
            };
        }
    }

    // Registrar o novo convite.
    const { data: invitation, error: createError } = await supabaseAdmin
        .from("organization_invitations")
        .insert({
            organization_id: organizationId,
            email,
            role_id: roleId,
            invited_by: invitedBy,
            status: "pending",
        })
        .select("id")
        .single();

    if (createError || !invitation) {
        console.error("Erro ao registrar convite:", createError);

        // Limite de usuários do plano (migração 021): a mensagem já vem pronta.
        if (createError?.code === "NXLIM") {
            return { success: false, error: createError.message };
        }

        return {
            success: false,
            error: "Não foi possível registrar o convite.",
        };
    }

    // Enviar o convite por e-mail.

    // Endereço do sistema em produção (variável SITE_URL da Edge Function).
    const siteUrl = (Deno.env.get("SITE_URL") ?? "http://localhost:5173").replace(/\/$/, "");
    const redirectTo =
        `${siteUrl}/accept-invitation?invitation=${invitation.id}`;


    const { error: inviteError } =
        await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
            redirectTo,
            data: {
                full_name: name,
                organization_invitation_id: invitation.id,
            },
        });

    if (inviteError) {
        console.error("Erro ao enviar convite:", inviteError);

        const { error: rollbackError } = await supabaseAdmin
            .from("organization_invitations")
            .delete()
            .eq("id", invitation.id);

        if (rollbackError) {
            console.error(
                "Erro ao remover convite após falha:",
                rollbackError,
            );
        }

        return {
            success: false,
            error: "Não foi possível enviar o convite por e-mail.",
        };
    }

    return { success: true };
}
