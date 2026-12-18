import type { Prisma } from "@prisma/client";
import { prisma } from "../db/prisma.js";

export async function getAllCategories() {
    return prisma.nodeCategory.findMany({
        where: {isAvailable: true},
        orderBy: {displayOrder: 'asc'}
    });
}

export async function getAllTriggerMechanisms() {
    return prisma.triggerMechanism.findMany({
        orderBy: { displayOrder: 'asc' }
    });
}

export async function getAllNodes(categorySlug?: string) {
    const where: Prisma.NodeDefinitionWhereInput = {};
    if (categorySlug) {
        where.categorySlug = categorySlug;
    }

    return prisma.nodeDefinition.findMany({
        where,
        include: {
            category: {
                select: {
                    slug: true,
                    name: true
                }
            }
        },
        orderBy: {
            name: 'asc'
        }
    });
}

export async function getNodeByType(type: string) {
    return prisma.nodeDefinition.findUnique({
        where: {type},
        include: {
            category: {
                select: {
                    slug: true,
                    name: true
                }
            }
        }
    })
}