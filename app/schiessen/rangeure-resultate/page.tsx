import PageContent from "@/components/PageContent/PageContent";
import PageHeading from "@/components/PageHeading/PageHeading";
import { SiteContent } from "@/globals/globals_interface";
import { siteMetaData } from "@/globals/utils";
import { notFound } from "next/navigation";

// Die zusammengeführten Inhalte liegen im CMS weiterhin unter diesem pageName.
const siteName = "Resultate"

async function getSiteContent(siteName:string){
    const filter = encodeURIComponent(JSON.stringify({ pageName: siteName }))
    const getSiteContent:Response = await fetch(
        `https://cms.sksf27.ch/api/content/items/pages?filter=${filter}`,
        {
            headers: {
                'api-key': `${process.env.CMS}`,
            },
            next: {
                revalidate: 10,
            }
        }
    )

    if (!getSiteContent.ok) {
        throw new Error(`CMS-Seite "${siteName}" konnte nicht geladen werden (${getSiteContent.status}).`)
    }

    const siteContent:SiteContent[] = await getSiteContent.json()
    if (!siteContent.length) notFound()
    return siteContent
}

export async function generateMetadata(){
    const data = await getSiteContent(siteName)
    return siteMetaData(data[0].metadata)
}

export default async function Page(){

    const siteContent:SiteContent[] = await getSiteContent(siteName)

    return(
        <main>
            <section>
                <PageHeading image={siteContent[0].pageHeader.path} />
                <PageContent siteContent={siteContent} />
            </section>
        </main>
    )
}
