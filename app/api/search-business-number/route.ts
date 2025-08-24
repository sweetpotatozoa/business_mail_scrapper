import { NextRequest, NextResponse } from 'next/server';
import { XMLParser } from 'fast-xml-parser';

export async function POST(request: NextRequest) {
    try {
        const { companyName } = await request.json();

        if (!companyName) {
            return NextResponse.json({ success: false, error: 'Company name is required' });
        }

        const params = new URLSearchParams({
            key: 'ZGV2ZWxvcGVyQGJ1aWxkd2lzaC5rciAg',
            gb: '3',
            q: companyName,
            type: 'xml',
            page: '1',
            pagecnt: '5',
        });

        const response = await fetch(`https://bizno.net/api/fapi?${params}`);

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const xmlText = await response.text();

        // XML 파싱
        const parser = new XMLParser();
        const xmlDoc = parser.parse(xmlText);

        // 🔧 수정: 숫자 0과 비교
        const resultCode = xmlDoc.response?.header?.resultCode;
        if (resultCode !== 0) {
            const resultMsg = xmlDoc.response?.header?.resultMsg || 'Unknown error';
            return NextResponse.json({ success: false, error: `API_ERROR: ${resultMsg}` });
        }

        const items = xmlDoc.response?.body?.items?.item;
        if (items) {
            const itemArray = Array.isArray(items) ? items : [items];
            if (itemArray.length > 0) {
                const firstItem = itemArray[0];
                const businessNumber = firstItem.bno || '';
                const matchedName = (firstItem.company || '')
                    .replace(/&#40;/g, '(')
                    .replace(/&#41;/g, ')')
                    .replace(/&amp;/g, '&');
                const status = firstItem.bstt || '';

                return NextResponse.json({
                    success: true,
                    businessNumber,
                    matchedName,
                    status,
                    totalResults: itemArray.length,
                });
            }
        }

        return NextResponse.json({ success: false, error: 'No results found' });
    } catch (error) {
        console.error('Business number search error:', error);
        return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
}
